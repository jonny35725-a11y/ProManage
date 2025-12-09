import React from 'react';
import { FolderOpen, Calendar, Umbrella, Shield, Users, DollarSign } from 'lucide-react';
import { FolderCard } from './FolderCard';
import { useAccessControl } from '../../hooks/useAccessControl';
import { useMasterUser } from '../../hooks/useMasterUser';

interface DashboardProps {
  onNavigate: (path: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { hasAccess } = useAccessControl();
  const { isMasterUser } = useMasterUser();

  const folders = [
    {
      title: 'Prosjekter',
      icon: FolderOpen,
      count: undefined,
      path: 'prosjekter'
    },
    {
      title: 'Fremdrift plan',
      icon: Calendar,
      count: undefined,
      path: 'fremdrift'
    },
    {
      title: 'Ferie plan',
      icon: Umbrella,
      count: undefined,
      path: 'ferie'
    },
    {
      title: 'Bedrift HMS',
      icon: Shield,
      count: undefined,
      path: 'hms'
    },
    {
      title: 'Ansatte',
      icon: Users,
      count: undefined,
      path: 'ansatte'
    },
    {
      title: 'Driftsbudsjett',
      icon: DollarSign,
      count: undefined,
      path: 'budsjett'
    },
    {
      title: 'Likviditetsbudsjett',
      icon: DollarSign,
      count: undefined,
      path: 'likviditetsbudsjett'
    }
  ];

  // Filter folders based on user access
  const accessibleFolders = folders.filter(folder => 
    isMasterUser || hasAccess(folder.path)
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Dashboard</h2>
        <p className="text-sm sm:text-base text-gray-600">
          Velg en mappe for å fortsette
          {!isMasterUser && (
            <span className="text-xs sm:text-sm text-gray-500 block mt-1">
              Du har tilgang til {accessibleFolders.length} av {folders.length} mapper
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {accessibleFolders.map((folder) => (
          <FolderCard
            key={folder.path}
            title={folder.title}
            icon={folder.icon}
            count={folder.count}
            onClick={() => onNavigate(folder.path)}
          />
        ))}
      </div>
      
      {!isMasterUser && accessibleFolders.length < folders.length && (
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">
            <Shield className="w-4 h-4 inline mr-1" />
            Du har begrenset tilgang til systemet. Kontakt administrator for å få tilgang til flere mapper.
          </p>
        </div>
      )}
    </div>
  );
}