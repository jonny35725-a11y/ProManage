import React, { useState, useEffect } from 'react';
import { Plus, ArrowLeft, X } from 'lucide-react';
import { ProjectCard } from './ProjectCard';
import { CreateProjectModal } from './CreateProjectModal';
import { useProjects } from '../../hooks/useProjects';
import { Project } from '../../types';
import { supabase } from '../../lib/supabase';

interface ProjectListProps {
  status: string;
  title: string;
  onProjectClick: (project: Project) => void;
  showActions?: boolean;
  actionType?: 'start' | 'complete' | 'pricing';
  showDelete?: boolean;
  onBack?: () => void;
}

export function ProjectList({
  status,
  title,
  onProjectClick,
  showActions = false,
  actionType,
  showDelete = false,
  onBack
}: ProjectListProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [assignments, setAssignments] = useState<{ [projectId: string]: string[] }>({});
  const [employees, setEmployees] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const { projects, loading, createProject, updateProjectStatus, deleteProject } = useProjects(status);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        console.log('Fetching employees from employees table...');
        const { data: employeeList, error } = await supabase
          .from('employees')
          .select('id, name, email')
          .order('name');

        if (error) {
          console.error('Error fetching employees:', error);
          return;
        }

        console.log('Fetched employees:', employeeList);
        setEmployees(employeeList || []);
      } catch (err) {
        console.error('Error fetching employees:', err);
      }
    };

    fetchEmployees();

    const channel = supabase
      .channel('employees-changes-projectlist')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'employees'
        },
        () => {
          fetchEmployees();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const handleCreateProject = async (projectData: any) => {
    try {
      await createProject(projectData, '', status);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Feil ved opprettelse av prosjekt: ' + (error instanceof Error ? error.message : 'Ukjent feil'));
    }
  };

  const handleAssignEmployees = (project: Project) => {
    setSelectedProject(project);
    setShowAssignModal(true);
  };

  const handleSaveAssignments = (employeeIds: string[]) => {
    if (selectedProject) {
      setAssignments(prev => ({
        ...prev,
        [selectedProject.id]: employeeIds
      }));
      
      // Save to localStorage for fremdriftsplan
      const savedAssignments = localStorage.getItem('projectAssignments');
      const existingAssignments = savedAssignments ? JSON.parse(savedAssignments) : {};
      const updatedAssignments = {
        ...existingAssignments,
        [selectedProject.id]: {
          projectId: selectedProject.id,
          employeeIds,
          startDate: selectedProject.start_date,
          endDate: selectedProject.end_date
        }
      };
      localStorage.setItem('projectAssignments', JSON.stringify(updatedAssignments));
      
      setShowAssignModal(false);
      setSelectedProject(null);
    }
  };

  const getAssignedEmployeeNames = (projectId: string): string[] => {
    const assignedIds = assignments[projectId] || [];
    return assignedIds.map(id => {
      const employee = employees.find(emp => emp.id === id);
      return employee ? employee.name : 'Ukjent';
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
          <p className="text-gray-600">{projects.length} {projects.length === 1 ? 'prosjekt' : 'prosjekter'}</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tilbake</span>
            </button>
          )}
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nytt prosjekt</span>
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Ingen prosjekter funnet</p>
          <p className="text-gray-400 text-sm mt-2">Klikk "Nytt prosjekt" for å opprette det første prosjektet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onProjectClick={onProjectClick}
              onStatusChange={updateProjectStatus}
              onDelete={deleteProject}
              onAssignEmployees={handleAssignEmployees}
              showActions={showActions}
              actionType={actionType}
              showDelete={showDelete}
              assignedEmployees={getAssignedEmployeeNames(project.id)}
            />
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateProjectModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateProject}
        />
      )}
      
      {showAssignModal && selectedProject && (
        <AssignEmployeesModal
          project={selectedProject}
          employees={employees}
          currentAssignments={assignments[selectedProject.id] || []}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedProject(null);
          }}
          onSave={handleSaveAssignments}
        />
      )}
    </div>
  );
}

interface Employee {
  id: string;
  name: string;
  email: string;
}

interface AssignEmployeesModalProps {
  project: Project;
  employees: Employee[];
  currentAssignments: string[];
  onClose: () => void;
  onSave: (employeeIds: string[]) => void;
}

function AssignEmployeesModal({
  project,
  employees,
  currentAssignments,
  onClose,
  onSave
}: AssignEmployeesModalProps) {
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>(currentAssignments);

  console.log('AssignEmployeesModal - employees:', employees);
  console.log('AssignEmployeesModal - employees.length:', employees.length);

  const handleToggleEmployee = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSubmit = () => {
    onSave(selectedEmployees);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Tildel ansatte</h3>
            <p className="text-sm text-gray-600">{project.name}</p>
            <p className="text-xs text-gray-500">
              Status: {project.status === 'aktive' ? 'Aktive' : 'Påbegynt'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mb-6">
          {employees.map(employee => (
            <label
              key={employee.id}
              className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedEmployees.includes(employee.id)}
                onChange={() => handleToggleEmployee(employee.id)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{employee.name}</p>
                <p className="text-sm text-gray-500">{employee.email}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Avbryt
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Tildel ({selectedEmployees.length})
          </button>
        </div>
      </div>
    </div>
  );
}