import React from 'react';
import { Video as LucideIcon } from 'lucide-react';

interface FolderCardProps {
  title: string;
  icon: LucideIcon;
  count?: number;
  onClick: () => void;
}

export function FolderCard({ title, icon: Icon, count, onClick }: FolderCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 text-left w-full group"
    >
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          {count !== undefined && (
            <p className="text-sm text-gray-600 mt-1">
              {count} {count === 1 ? 'dokument' : 'dokumenter'}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}