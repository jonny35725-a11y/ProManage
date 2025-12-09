import React from 'react';
import { FolderOpen, ArrowLeft, Plus } from 'lucide-react';
import { FolderCard } from '../Dashboard/FolderCard';
import { useProjects } from '../../hooks/useProjects';

interface ProjectsOverviewProps {
  onNavigate: (path: string) => void;
  onBack?: () => void;
  onCreateProject?: () => void;
}

export function ProjectsOverview({ onNavigate, onBack, onCreateProject }: ProjectsOverviewProps) {
  const { projects: aktiveProjects } = useProjects('aktive');
  const { projects: pabegyntProjects } = useProjects('pabegynt');
  const { projects: tilPrisingProjects } = useProjects('til_prising');
  const { projects: ferdigstilteProjects } = useProjects('ferdigstilte');

  const projectFolders = [
    {
      title: 'Nytt Pristilbud',
      count: tilPrisingProjects.length,
      path: 'prosjekter/ny-pristilbud'
    },
    {
      title: 'Aktive prosjekter',
      count: aktiveProjects.length,
      path: 'prosjekter/aktive'
    },
    {
      title: 'Pågår',
      count: pabegyntProjects.length,
      path: 'prosjekter/pabegynt'
    },
    {
      title: 'Ferdigstilte prosjekter',
      count: ferdigstilteProjects.length,
      path: 'prosjekter/ferdigstilte'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Prosjekter</h2>
          <p className="text-gray-600">Velg en prosjektmappe for å fortsette</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {onCreateProject && (
            <button
              onClick={onCreateProject}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nytt prosjekt</span>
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
        {projectFolders.map((folder) => (
          <FolderCard
            key={folder.path}
            title={folder.title}
            icon={FolderOpen}
            count={folder.count}
            onClick={() => onNavigate(folder.path)}
          />
        ))}
      </div>
    </div>
  );
}