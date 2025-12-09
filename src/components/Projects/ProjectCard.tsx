import React from 'react';
import { Calendar, Play, CheckCircle, ThumbsUp, ThumbsDown, Circle, Trash2, CalendarDays, Printer, Users } from 'lucide-react';
import { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
  onProjectClick: (project: Project) => void;
  onStatusChange?: (projectId: string, newStatus: string) => void;
  onDelete?: (projectId: string) => void;
  onAssignEmployees?: (project: Project) => void;
  showActions?: boolean;
  actionType?: 'start' | 'complete' | 'pricing';
  showDelete?: boolean;
  assignedEmployees?: string[];
}

export function ProjectCard({ 
  project, 
  onProjectClick, 
  onStatusChange, 
  onDelete,
  onAssignEmployees,
  showActions = false, 
  actionType,
  showDelete = false,
  assignedEmployees = []
}: ProjectCardProps) {
  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onStatusChange) return;

    switch (actionType) {
      case 'start':
        onStatusChange(project.id, 'pabegynt');
        break;
      case 'complete':
        onStatusChange(project.id, 'ferdigstilte');
        break;
    }
  };

  const handleApprove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onStatusChange) {
      onStatusChange(project.id, 'aktive');
    }
  };

  const handleReject = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      if (confirm('Er du sikker på at du vil avvise og slette dette prosjektet?')) {
        onDelete(project.id);
      }
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      if (confirm('Er du sikker på at du vil slette dette ferdigstilte prosjektet? Denne handlingen kan ikke angres.')) {
        onDelete(project.id);
      }
    }
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1>${project.name}</h1>
        <p><strong>Status:</strong> ${getStatusLabel(project.status)}</p>
        <p><strong>Opprettet:</strong> ${new Date(project.created_at).toLocaleDateString('no-NO')}</p>
        ${project.description ? `<p><strong>Beskrivelse:</strong> ${project.description}</p>` : ''}
        ${project.customer_name ? `<p><strong>Kunde:</strong> ${project.customer_name}</p>` : ''}
        ${project.customer_address ? `<p><strong>Adresse:</strong> ${project.customer_address}</p>` : ''}
        ${project.customer_email ? `<p><strong>E-post:</strong> ${project.customer_email}</p>` : ''}
        ${project.customer_phone ? `<p><strong>Telefon:</strong> ${project.customer_phone}</p>` : ''}
        ${project.start_date ? `<p><strong>Startdato:</strong> ${new Date(project.start_date).toLocaleDateString('no-NO')}</p>` : ''}
        ${project.end_date ? `<p><strong>Sluttdato:</strong> ${new Date(project.end_date).toLocaleDateString('no-NO')}</p>` : ''}
        ${assignedEmployees.length > 0 ? `<p><strong>Tildelte ansatte:</strong> ${assignedEmployees.join(', ')}</p>` : ''}
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleAssignEmployees = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAssignEmployees) {
      onAssignEmployees(project);
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aktive':
        return 'bg-green-500';
      case 'pabegynt':
        return 'bg-blue-500';
      case 'til_prising':
        return 'bg-yellow-500';
      case 'ventende':
        return 'bg-orange-500';
      case 'ferdigstilte':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'aktive':
        return 'Aktive';
      case 'pabegynt':
        return 'Påbegynt';
      case 'til_prising':
        return 'Til prising';
      case 'ventende':
        return 'Ventende';
      case 'ferdigstilte':
        return 'Ferdigstilt';
      default:
        return status;
    }
  };

  return (
    <div
      onClick={() => onProjectClick(project)}
      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
          {project.name}
        </h3>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>{new Date(project.created_at).toLocaleDateString('no-NO')}</span>
        </div>
      </div>
      
      {project.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {project.description}
        </p>
      )}

      <div className="flex items-center space-x-2 mb-4">
        <div className={`w-3 h-3 rounded-full ${getStatusColor(project.status)}`}></div>
        <span className="text-sm text-gray-600">
          Status: {getStatusLabel(project.status)}
        </span>
      </div>

      <div className="mb-4 space-y-2">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <CalendarDays className="w-4 h-4 text-green-600" />
          <span>Start: {project.start_date ? new Date(project.start_date).toLocaleDateString('no-NO') : 'Ikke satt'}</span>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <CalendarDays className="w-4 h-4 text-red-600" />
          <span>Slutt: {project.end_date ? new Date(project.end_date).toLocaleDateString('no-NO') : 'Ikke satt'}</span>
        </div>
      </div>

      {/* Assigned Employees */}
      {assignedEmployees.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Tildelte ansatte:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {assignedEmployees.map((employee, index) => (
              <span
                key={index}
                className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium"
              >
                {employee}
              </span>
            ))}
          </div>
        </div>
      )}

      {(showActions || showDelete) && (
        <div className="flex justify-end space-x-2">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-lg text-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Skriv ut</span>
          </button>
          
          {(project.status === 'aktive' || project.status === 'pabegynt') && onAssignEmployees && (
            <button
              onClick={handleAssignEmployees}
              className="flex items-center space-x-1 bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded-lg text-sm transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Tildel ansatte</span>
            </button>
          )}
          
          {showDelete && (
            <button
              onClick={handleDelete}
              className="flex items-center space-x-1 bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-lg text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Slett</span>
            </button>
          )}
          
          {actionType === 'pricing' && (
            <>
              <button
                onClick={handleApprove}
                className="flex items-center space-x-1 bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg text-sm transition-colors"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>Godkjent</span>
              </button>
              <button
                onClick={handleReject}
                className="flex items-center space-x-1 bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-lg text-sm transition-colors"
              >
                <ThumbsDown className="w-4 h-4" />
                <span>Avvist</span>
              </button>
            </>
          )}
          
          {actionType === 'start' && (
            <button
              onClick={handleAction}
              className="flex items-center space-x-1 bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg text-sm transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Start</span>
            </button>
          )}
          
          {actionType === 'complete' && (
            <button
              onClick={handleAction}
              className="flex items-center space-x-1 bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded-lg text-sm transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Ferdigstill</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}