import React, { useState, useEffect } from 'react';
import { Shield, ArrowLeft, AlertTriangle, ClipboardCheck, FileText, Users, HardHat, Wrench } from 'lucide-react';
import { FolderCard } from '../Dashboard/FolderCard';
import { supabase } from '../../lib/supabase';

interface HMSOverviewProps {
  onNavigate: (path: string) => void;
  onBack?: () => void;
}

export function HMSOverview({ onNavigate, onBack }: HMSOverviewProps) {
  const [documentCounts, setDocumentCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchDocumentCounts();

    const subscription = supabase
      .channel('hms_documents_changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'documents' },
        () => {
          fetchDocumentCounts();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchDocumentCounts = async () => {
    const { data } = await supabase
      .from('documents')
      .select('folder_name')
      .is('project_id', null);

    if (data) {
      const counts: Record<string, number> = {};
      data.forEach(doc => {
        counts[doc.folder_name] = (counts[doc.folder_name] || 0) + 1;
      });
      setDocumentCounts(counts);
    }
  };

  const hmsFolders = [
    {
      title: 'Risikovurderinger (ROS)',
      icon: AlertTriangle,
      count: documentCounts['hms-risikovurderinger'] || 0,
      path: 'hms/risikovurderinger',
      description: 'Risikovurderinger for arbeidsplasser og aktiviteter'
    },
    {
      title: 'Sikre Jobb Analyser (SJA)',
      icon: ClipboardCheck,
      count: documentCounts['hms-sja'] || 0,
      path: 'hms/sja',
      description: 'Sikre jobb analyser for spesifikke arbeidsoppgaver'
    },
    {
      title: 'Avviksskjemaer',
      icon: FileText,
      count: documentCounts['hms-avvik'] || 0,
      path: 'hms/avvik',
      description: 'Rapportering av avvik og nestenulykker'
    },
    {
      title: 'HMS-møter',
      icon: Users,
      count: documentCounts['hms-moter'] || 0,
      path: 'hms/moter',
      description: 'Referater fra HMS-møter og vernerunder'
    },
    {
      title: 'Verneutstyr',
      icon: HardHat,
      count: documentCounts['hms-verneutstyr'] || 0,
      path: 'hms/verneutstyr',
      description: 'Oversikt og kontroll av verneutstyr'
    },
    {
      title: 'Verktøy og Maskiner',
      icon: Wrench,
      count: documentCounts['hms-verktoy'] || 0,
      path: 'hms/verktoy',
      description: 'Kontroll og vedlikehold av verktøy og maskiner'
    },
    {
      title: 'HMS-opplæring',
      icon: FileText,
      count: documentCounts['hms-opplaring'] || 0,
      path: 'hms/opplaring',
      description: 'Dokumentasjon av HMS-opplæring og kurs'
    },
    {
      title: 'Beredskapsplaner',
      icon: Shield,
      count: documentCounts['hms-beredskap'] || 0,
      path: 'hms/beredskap',
      description: 'Beredskapsplaner og nødprosedyrer'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Bedrift HMS</h2>
          </div>
          <p className="text-gray-600">Helse, miljø og sikkerhet for tømrerbedrift</p>
          <p className="text-sm text-gray-500 mt-1">
            Komplett HMS-system tilpasset bygge- og anleggsbransjen
          </p>
        </div>
        
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        )}
      </div>

      {/* HMS Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Dager uten ulykker</p>
              <p className="text-2xl font-bold text-green-700">0</p>
            </div>
            <Shield className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Aktive ROS-analyser</p>
              <p className="text-2xl font-bold text-blue-700">0</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Åpne avvik</p>
              <p className="text-2xl font-bold text-yellow-700">0</p>
            </div>
            <FileText className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">HMS-møter i år</p>
              <p className="text-2xl font-bold text-purple-700">0</p>
            </div>
            <Users className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* HMS Folders */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hmsFolders.map((folder) => (
          <div key={folder.path} className="relative">
            <FolderCard
              title={folder.title}
              icon={folder.icon}
              count={folder.count}
              onClick={() => onNavigate(folder.path)}
            />
            <p className="text-xs text-gray-500 mt-2 px-2">
              {folder.description}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-12 bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          <h3 className="text-lg font-semibold text-red-900">Hurtighandlinger</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => onNavigate('hms/avvik')}
            className="bg-white border border-red-200 rounded-lg p-4 text-left hover:bg-red-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">Rapporter avvik</p>
                <p className="text-sm text-red-600">Meld fra om nestenulykker</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => onNavigate('hms/sja')}
            className="bg-white border border-red-200 rounded-lg p-4 text-left hover:bg-red-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <ClipboardCheck className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">Ny SJA</p>
                <p className="text-sm text-red-600">Opprett sikker jobb analyse</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => onNavigate('hms/verneutstyr')}
            className="bg-white border border-red-200 rounded-lg p-4 text-left hover:bg-red-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <HardHat className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">Kontroller verneutstyr</p>
                <p className="text-sm text-red-600">Sjekk status på utstyr</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}