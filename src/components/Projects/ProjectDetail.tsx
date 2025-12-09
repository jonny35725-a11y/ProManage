import React from 'react';
import { Plus, ArrowLeft, Share2, Shield } from 'lucide-react';
import { Project, PROJECT_FOLDERS } from '../../types';
import { FolderCard } from '../Dashboard/FolderCard';
import { ShareProjectModal } from './ShareProjectModal';
import { ProjectHMSModal } from './ProjectHMSModal';
import { ChangeOrderTemplate } from './ChangeOrderTemplate';
import { ProjectDocumentGenerator } from './ProjectDocumentGenerator';
import { ProjectDescriptionTemplate } from './ProjectDescriptionTemplate';
import { MaintenancePlanTemplate } from './MaintenancePlanTemplate';
import { SubcontractorTemplate } from './SubcontractorTemplate';
import { useDocuments } from '../../hooks/useDocuments';
import * as Icons from 'lucide-react';

interface ProjectDetailProps {
  project: Project;
  onFolderClick: (folderName: string) => void;
  onBack?: () => void;
  isOwner?: boolean;
}

export function ProjectDetail({ project, onFolderClick, onBack, isOwner = true }: ProjectDetailProps) {
  const [showShareModal, setShowShareModal] = React.useState(false);
  const [showHMSModal, setShowHMSModal] = React.useState(false);
  const [showChangeOrderModal, setShowChangeOrderModal] = React.useState(false);
  const [showProjectDocumentModal, setShowProjectDocumentModal] = React.useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = React.useState(false);
  const [showMaintenancePlanModal, setShowMaintenancePlanModal] = React.useState(false);
  const [showSubcontractorModal, setShowSubcontractorModal] = React.useState(false);
  const [documentCounts, setDocumentCounts] = React.useState<{ [key: string]: number }>({});
  const folders = PROJECT_FOLDERS[project.status] || [];
  const { getDocumentCount } = useDocuments();

  React.useEffect(() => {
    const fetchCounts = async () => {
      const counts: { [key: string]: number } = {};
      for (const folder of folders) {
        counts[folder.name] = await getDocumentCount(project.id, folder.name);
      }
      setDocumentCounts(counts);
    };
    fetchCounts();
  }, [project.id, folders]);

  const handleFolderClick = (folderName: string) => {
    if (folderName === 'Endringsskjema') {
      setShowChangeOrderModal(true);
    } else if (folderName === 'Beskrivelser') {
      setShowDescriptionModal(true);
    } else if (folderName === 'Vedlikeholdsplan') {
      setShowMaintenancePlanModal(true);
    } else if (folderName === 'Underlevrandør') {
      setShowSubcontractorModal(true);
    } else if (folderName === 'Prosjektdokumentasjon' && project.status === 'ferdigstilte') {
      setShowProjectDocumentModal(true);
    } else if (folderName === 'HMS') {
      setShowHMSModal(true);
    } else {
      onFolderClick(folderName);
    }
  };

  // If showing change order modal, render it
  if (showChangeOrderModal) {
    return (
      <ChangeOrderTemplate
        project={project}
        onBack={() => setShowChangeOrderModal(false)}
      />
    );
  }

  // If showing project document modal, render it
  if (showProjectDocumentModal) {
    return (
      <ProjectDocumentGenerator
        project={project}
        onBack={() => setShowProjectDocumentModal(false)}
      />
    );
  }

  // If showing description modal, render it
  if (showDescriptionModal) {
    return (
      <ProjectDescriptionTemplate
        project={project}
        onBack={() => setShowDescriptionModal(false)}
      />
    );
  }

  // If showing maintenance plan modal, render it
  if (showMaintenancePlanModal) {
    return (
      <MaintenancePlanTemplate
        project={project}
        onBack={() => setShowMaintenancePlanModal(false)}
      />
    );
  }

  // If showing subcontractor modal, render it
  if (showSubcontractorModal) {
    return (
      <SubcontractorTemplate
        project={project}
        onBack={() => setShowSubcontractorModal(false)}
      />
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h2>
          {project.description && (
            <p className="text-gray-600 mb-4">{project.description}</p>
          )}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>Opprettet: {new Date(project.created_at).toLocaleDateString('no-NO')}</span>
            <span>Status: {project.status.replace('_', ' ')}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {isOwner && (
            <button
              onClick={() => setShowHMSModal(true)}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              <Shield className="w-4 h-4" />
              <span>HMS</span>
            </button>
          )}
          
          {isOwner && (
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Del prosjekt</span>
            </button>
          )}
          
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {folders.map((folder) => {
          const IconComponent = (Icons as any)[folder.icon] as React.ComponentType<any>;
          
          return (
            <FolderCard
              key={folder.name}
              title={folder.name}
              icon={IconComponent}
              count={documentCounts[folder.name] || 0}
              onClick={() => handleFolderClick(folder.name)}
            />
          );
        })}
      </div>
      
      {showShareModal && (
        <ShareProjectModal
          project={project}
          onClose={() => setShowShareModal(false)}
        />
      )}
      
      {showHMSModal && (
        <ProjectHMSModal
          project={project}
          onClose={() => setShowHMSModal(false)}
        />
      )}
    </div>
  );
}