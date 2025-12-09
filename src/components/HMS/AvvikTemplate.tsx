import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, FileText, Save, Eye, Trash2, AlertCircle, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { downloadAsPDF, generateAvvikHTML } from '../../utils/downloadUtils';

interface AvvikData {
  id: string;
  title: string;
  location: string;
  date: string;
  time: string;
  reporter: string;
  type: 'ulykke' | 'nestenulykke' | 'farlig_forhold' | 'miljøavvik';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  immediateActions: string;
  rootCause: string;
  correctiveActions: string;
  responsible: string;
  dueDate: string;
  status: 'open' | 'in_progress' | 'closed';
  witnesses: string[];
  createdAt: string;
}

interface AvvikTemplateProps {
  onBack: () => void;
  projectId?: string;
}

export function AvvikTemplate({ onBack, projectId }: AvvikTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [avvikList, setAvvikList] = useState<AvvikData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAvvikDocuments();
  }, []);

  const loadAvvikDocuments = async () => {
    try {
      let query = supabase
        .from('documents')
        .select('*')
        .eq('folder_name', 'hms-avvik');

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      const avvikData: AvvikData[] = [];
      for (const doc of data || []) {
        try {
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('project-documents')
            .download(doc.storage_path);

          if (downloadError) throw downloadError;

          const text = await fileData.text();
          const avvikDoc = JSON.parse(text);
          avvikData.push({ ...avvikDoc, id: doc.id });
        } catch (err) {
          console.error('Error loading Avvik document:', err);
        }
      }

      setAvvikList(avvikData);
    } catch (error) {
      console.error('Error loading Avvik documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    reporter: '',
    type: 'nestenulykke' as const,
    severity: 'medium' as const,
    description: '',
    immediateActions: '',
    rootCause: '',
    correctiveActions: '',
    responsible: '',
    dueDate: '',
    witnesses: ['']
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const newAvvik: AvvikData = {
        id: Date.now().toString(),
        ...formData,
        status: 'open',
        witnesses: formData.witnesses.filter(w => w.trim() !== ''),
        createdAt: new Date().toISOString()
      };

      const jsonBlob = new Blob([JSON.stringify(newAvvik, null, 2)], { type: 'application/json' });
      const fileName = `Avvik_${newAvvik.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
      const filePath = `hms/hms-avvik/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-documents')
        .upload(filePath, jsonBlob);

      if (uploadError) throw uploadError;

      // If projectId exists, save BOTH to project and company HMS
      if (projectId) {
        // Save to project HMS
        const { error: projectDbError } = await supabase
          .from('documents')
          .insert({
            project_id: projectId,
            user_id: user.id,
            file_name: fileName,
            file_path: filePath,
            storage_path: filePath,
            file_type: 'json',
            file_size: jsonBlob.size,
            folder_name: 'hms-avvik'
          });

        if (projectDbError) {
          await supabase.storage.from('project-documents').remove([filePath]);
          throw projectDbError;
        }

        // Also save to company HMS (duplicate with project_id = null)
        const companyFileName = `Avvik_Company_${newAvvik.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
        const companyFilePath = `hms/hms-avvik/${companyFileName}`;

        const { error: companyUploadError } = await supabase.storage
          .from('project-documents')
          .upload(companyFilePath, jsonBlob);

        if (!companyUploadError) {
          await supabase
            .from('documents')
            .insert({
              project_id: null,
              user_id: user.id,
              file_name: companyFileName,
              file_path: companyFilePath,
              storage_path: companyFilePath,
              file_type: 'json',
              file_size: jsonBlob.size,
              folder_name: 'hms-avvik'
            });
        }
      } else {
        // Save only to company HMS
        const { error: dbError } = await supabase
          .from('documents')
          .insert({
            project_id: null,
            user_id: user.id,
            file_name: fileName,
            file_path: filePath,
            storage_path: filePath,
            file_type: 'json',
            file_size: jsonBlob.size,
            folder_name: 'hms-avvik'
          });

        if (dbError) {
          await supabase.storage.from('project-documents').remove([filePath]);
          throw dbError;
        }
      }

      await loadAvvikDocuments();
      setShowCreateForm(false);
      setFormData({
        title: '',
        location: '',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        reporter: '',
        type: 'nestenulykke',
        severity: 'medium',
        description: '',
        immediateActions: '',
        rootCause: '',
        correctiveActions: '',
        responsible: '',
        dueDate: '',
        witnesses: ['']
      });
    } catch (error) {
      console.error('Error saving Avvik:', error);
      alert('Feil ved lagring av avvik. Prøv igjen.');
    }
  };

  const addWitness = () => {
    setFormData(prev => ({
      ...prev,
      witnesses: [...prev.witnesses, '']
    }));
  };

  const updateWitness = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      witnesses: prev.witnesses.map((w, i) => i === index ? value : w)
    }));
  };

  const deleteAvvik = async (id: string) => {
    if (!confirm('Er du sikker på at du vil slette dette avviksskjemaet?')) {
      return;
    }

    try {
      const { data: doc, error: fetchError } = await supabase
        .from('documents')
        .select('storage_path')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      await supabase.storage
        .from('project-documents')
        .remove([doc.storage_path]);

      const { error: deleteError } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      await loadAvvikDocuments();
    } catch (error) {
      console.error('Error deleting Avvik:', error);
      alert('Feil ved sletting av avvik. Prøv igjen.');
    }
  };

  const updateStatus = (id: string, newStatus: 'open' | 'in_progress' | 'closed') => {
    setAvvikList(prev => prev.map(avvik => 
      avvik.id === id ? { ...avvik, status: newStatus } : avvik
    ));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'ulykke': return 'bg-red-100 text-red-800';
      case 'nestenulykke': return 'bg-orange-100 text-orange-800';
      case 'farlig_forhold': return 'bg-yellow-100 text-yellow-800';
      case 'miljøavvik': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'ulykke': return 'Ulykke';
      case 'nestenulykke': return 'Nestenulykke';
      case 'farlig_forhold': return 'Farlig forhold';
      case 'miljøavvik': return 'Miljøavvik';
      default: return type;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'critical': return 'Kritisk';
      case 'high': return 'Høy';
      case 'medium': return 'Middels';
      case 'low': return 'Lav';
      default: return severity;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open': return 'Åpen';
      case 'in_progress': return 'Under arbeid';
      case 'closed': return 'Lukket';
      default: return status;
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Nytt Avviksskjema</h2>
            <p className="text-gray-600">Rapporter avvik, nestenulykker eller farlige forhold</p>
          </div>
          
          <button
            onClick={() => setShowCreateForm(false)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tittel på avvik *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Nestenulykke - Fall fra stige"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sted for hendelse *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Adresse eller beskrivelse av sted"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tidspunkt *
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rapportert av *
              </label>
              <input
                type="text"
                value={formData.reporter}
                onChange={(e) => setFormData(prev => ({ ...prev, reporter: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på person som rapporterer"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type avvik *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="nestenulykke">Nestenulykke</option>
                <option value="ulykke">Ulykke</option>
                <option value="farlig_forhold">Farlig forhold</option>
                <option value="miljøavvik">Miljøavvik</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alvorlighetsgrad *
              </label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="low">Lav</option>
                <option value="medium">Middels</option>
                <option value="high">Høy</option>
                <option value="critical">Kritisk</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ansvarlig for oppfølging
              </label>
              <input
                type="text"
                value={formData.responsible}
                onChange={(e) => setFormData(prev => ({ ...prev, responsible: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på ansvarlig person"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse av hendelse *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detaljert beskrivelse av hva som skjedde..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Umiddelbare tiltak
            </label>
            <textarea
              value={formData.immediateActions}
              onChange={(e) => setFormData(prev => ({ ...prev, immediateActions: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Hvilke tiltak ble iverksatt umiddelbart..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Årsaksanalyse
            </label>
            <textarea
              value={formData.rootCause}
              onChange={(e) => setFormData(prev => ({ ...prev, rootCause: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Hva var årsaken til hendelsen..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Korrigerende tiltak
            </label>
            <textarea
              value={formData.correctiveActions}
              onChange={(e) => setFormData(prev => ({ ...prev, correctiveActions: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Hvilke tiltak skal iverksettes for å forhindre gjentakelse..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Frist for oppfølging
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Vitner
              </label>
              <button
                type="button"
                onClick={addWitness}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til vitne
              </button>
            </div>
            <div className="space-y-2">
              {formData.witnesses.map((witness, index) => (
                <input
                  key={index}
                  type="text"
                  value={witness}
                  onChange={(e) => updateWitness(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Navn på vitne"
                />
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Lagre avvik</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Avviksskjemaer</h2>
          <p className="text-gray-600">Oversikt over alle rapporterte avvik</p>
          <p className="text-sm text-gray-500 mt-1">
            {avvikList.length} {avvikList.length === 1 ? 'avvik' : 'avvik'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Rapporter avvik</span>
          </button>
          
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Laster avvik...</p>
        </div>
      ) : avvikList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen avvik rapportert ennå</p>
          <p className="text-gray-400 text-sm mb-4">Rapporter det første avviket</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Rapporter avvik
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {avvikList.map((avvik) => (
            <div
              key={avvik.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{avvik.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <span>{avvik.location}</span>
                      <span>•</span>
                      <span>{new Date(avvik.date).toLocaleDateString('no-NO')} {avvik.time}</span>
                      <span>•</span>
                      <span>Rapportert av: {avvik.reporter}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadAsPDF(generateAvvikHTML(avvik), `Avvik_${avvik.title.replace(/[^a-zA-Z0-9]/g, '_')}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span>Vis detaljer</span>
                  </button>
                  <button
                    onClick={() => deleteAvvik(avvik.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 text-sm">{avvik.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <span className="text-xs text-gray-500">Type</span>
                  <div className={`mt-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(avvik.type)}`}>
                    {getTypeLabel(avvik.type)}
                  </div>
                </div>
                
                <div>
                  <span className="text-xs text-gray-500">Alvorlighet</span>
                  <div className={`mt-1 px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(avvik.severity)}`}>
                    {getSeverityLabel(avvik.severity)}
                  </div>
                </div>
                
                <div>
                  <span className="text-xs text-gray-500">Status</span>
                  <div className={`mt-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(avvik.status)}`}>
                    {getStatusLabel(avvik.status)}
                  </div>
                </div>
                
                <div>
                  <span className="text-xs text-gray-500">Ansvarlig</span>
                  <div className="mt-1 text-sm text-gray-900">
                    {avvik.responsible || 'Ikke tildelt'}
                  </div>
                </div>
              </div>

              {avvik.status !== 'closed' && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateStatus(avvik.id, 'in_progress')}
                    className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-sm hover:bg-yellow-200 transition-colors"
                    disabled={avvik.status === 'in_progress'}
                  >
                    Start arbeid
                  </button>
                  <button
                    onClick={() => updateStatus(avvik.id, 'closed')}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm hover:bg-green-200 transition-colors"
                  >
                    Lukk avvik
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}