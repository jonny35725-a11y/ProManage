import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Users, Plus, X, ChevronLeft, ChevronRight, CreditCard as Edit } from 'lucide-react';
import { useProjects } from '../../hooks/useProjects';
import { useEmployees } from '../../hooks/useEmployees';
import { Project } from '../../types';
import { Employee } from '../../hooks/useEmployees';

interface FremdriftPlanProps {
  onBack: () => void;
}


interface ProjectAssignment {
  projectId: string;
  employeeIds: string[];
  startDate?: string;
  endDate?: string;
}

interface EmployeeAvailability {
  employeeId: string;
  unavailableDates: string[]; // Array of date strings in YYYY-MM-DD format
}

interface VacationDay {
  employeeId: string;
  date: string; // YYYY-MM-DD format
}

interface AbsenceRecord {
  id: string;
  type: 'egenmelding' | 'sykemelding' | 'ferie' | 'permisjon' | 'annet';
  startDate: string;
  endDate: string;
  reason: string;
  description?: string;
  employeeName: string;
  createdAt: string;
}

export function FremdriftPlan({ onBack }: FremdriftPlanProps) {
  const { projects: aktiveProjects } = useProjects('aktive');
  const { projects: pabegyntProjects } = useProjects('pabegynt');
  const { projects: ferdigstilteProjects } = useProjects('ferdigstilte');
  const { employees } = useEmployees();

  const [assignments, setAssignments] = useState<ProjectAssignment[]>([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [employeeAvailability, setEmployeeAvailability] = useState<EmployeeAvailability[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  // Mock vacation data - in real app this would be shared with FeriePlan
  const [vacationDays, setVacationDays] = useState<VacationDay[]>([
    { employeeId: '1', date: '2024-12-23' },
    { employeeId: '1', date: '2024-12-24' },
    { employeeId: '2', date: '2024-12-20' },
    { employeeId: '3', date: '2024-12-27' }
  ]);
  
  // Sick leave and absence data
  const [absenceRecords, setAbsenceRecords] = useState<AbsenceRecord[]>([]);

  // Load assignments from localStorage on component mount
  useEffect(() => {
    const savedAssignments = localStorage.getItem('projectAssignments');
    if (savedAssignments) {
      const assignmentData = JSON.parse(savedAssignments);
      const assignmentArray = Object.values(assignmentData) as ProjectAssignment[];
      setAssignments(assignmentArray);
    }
  }, []);

  // Load vacation days from localStorage on component mount
  useEffect(() => {
    const savedVacationDays = localStorage.getItem('vacationDays');
    if (savedVacationDays) {
      setVacationDays(JSON.parse(savedVacationDays));
    }
  }, []);
  
  // Load absence records from localStorage
  useEffect(() => {
    const loadAbsenceRecords = () => {
      const allAbsenceRecords: AbsenceRecord[] = [];
      
      // Load absence records for each employee
      employees.forEach(employee => {
        const employeeAbsenceKey = `absenceRecords_${employee.name}`;
        const savedAbsence = localStorage.getItem(employeeAbsenceKey);
        if (savedAbsence) {
          const employeeAbsence = JSON.parse(savedAbsence);
          const recordsWithEmployeeName = employeeAbsence.map((record: any) => ({
            ...record,
            employeeName: employee.name,
            employeeId: employee.id
          }));
          allAbsenceRecords.push(...recordsWithEmployeeName);
        }
      });
      
      setAbsenceRecords(allAbsenceRecords);
    };
    
    loadAbsenceRecords();
  }, []);

  // Listen for changes to vacation days from other components
  useEffect(() => {
    const handleStorageChange = () => {
      const savedVacationDays = localStorage.getItem('vacationDays');
      if (savedVacationDays) {
        setVacationDays(JSON.parse(savedVacationDays));
      }
      
      // Also reload absence records
      const allAbsenceRecords: AbsenceRecord[] = [];
      employees.forEach(employee => {
        const employeeAbsenceKey = `absenceRecords_${employee.name}`;
        const savedAbsence = localStorage.getItem(employeeAbsenceKey);
        if (savedAbsence) {
          const employeeAbsence = JSON.parse(savedAbsence);
          const recordsWithEmployeeName = employeeAbsence.map((record: any) => ({
            ...record,
            employeeName: employee.name,
            employeeId: employee.id
          }));
          allAbsenceRecords.push(...recordsWithEmployeeName);
        }
      });
      setAbsenceRecords(allAbsenceRecords);
    };

    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom events for same-tab updates
    window.addEventListener('vacationDaysUpdated', handleStorageChange);
    window.addEventListener('absenceRecordsUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('vacationDaysUpdated', handleStorageChange);
      window.removeEventListener('absenceRecordsUpdated', handleStorageChange);
    };
  }, []);

  // Combine all relevant projects
  const allProjects = [...aktiveProjects, ...pabegyntProjects, ...ferdigstilteProjects]
    .filter(project => project.start_date || project.end_date)
    .sort((a, b) => {
      const dateA = new Date(a.start_date || a.created_at);
      const dateB = new Date(b.start_date || b.created_at);
      return dateA.getTime() - dateB.getTime();
    });

  const getProjectAssignment = (projectId: string): string[] => {
    const assignment = assignments.find(a => a.projectId === projectId);
    return assignment ? assignment.employeeIds : [];
  };

  const getEmployeeName = (employeeId: string): string => {
    const employee = employees.find(e => e.id === employeeId);
    return employee ? employee.name : 'Ukjent';
  };

  const getAvailableEmployees = (): Employee[] => {
    const assignedEmployeeIds = new Set<string>();
    
    // Get all employees assigned to active and ongoing projects
    allProjects.forEach(project => {
      if (project.status === 'aktive' || project.status === 'pabegynt') {
        const projectAssignments = getProjectAssignment(project.id);
        projectAssignments.forEach(empId => assignedEmployeeIds.add(empId));
      }
    });

    return employees.filter(emp => !assignedEmployeeIds.has(emp.id));
  };

  const handleAssignEmployees = (projectId: string, employeeIds: string[]) => {
    const project = allProjects.find(p => p.id === projectId);
    setAssignments(prev => {
      const existing = prev.find(a => a.projectId === projectId);
      const newAssignments = existing
        ? prev.map(a => 
            a.projectId === projectId 
              ? { ...a, employeeIds, startDate: project?.start_date, endDate: project?.end_date }
              : a
          )
        : [...prev, { 
            projectId, 
            employeeIds, 
            startDate: project?.start_date, 
            endDate: project?.end_date 
          }];
      
      // Save to localStorage
      const assignmentData = {};
      newAssignments.forEach(assignment => {
        assignmentData[assignment.projectId] = assignment;
      });
      localStorage.setItem('projectAssignments', JSON.stringify(assignmentData));
      
      return newAssignments;
    });
  };

  const openAssignModal = (project: Project) => {
    setSelectedProject(project);
    setShowAssignModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aktive':
        return 'bg-green-500';
      case 'pabegynt':
        return 'bg-blue-500';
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
      case 'ferdigstilte':
        return 'Ferdigstilt';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Ikke satt';
    return new Date(dateString).toLocaleDateString('no-NO');
  };

  const availableEmployees = getAvailableEmployees();

  // Calendar functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDateString = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const isEmployeeAvailable = (employeeId: string, dateString: string) => {
    const availability = employeeAvailability.find(a => a.employeeId === employeeId);
    
    // Check if employee is on vacation (yellow - takes priority)
    const isOnVacation = vacationDays.some(vd => vd.employeeId === employeeId && vd.date === dateString);
    if (isOnVacation) return 'vacation';
    
    // Check if employee is on sick leave or other absence (red - high priority)
    const isOnSickLeave = absenceRecords.some(record => {
      if (record.employeeId !== employeeId) return false;
      const startDate = new Date(record.startDate);
      const endDate = new Date(record.endDate);
      const checkDate = new Date(dateString);
      return checkDate >= startDate && checkDate <= endDate;
    });
    if (isOnSickLeave) return 'sick';
    
    // Check if employee is unavailable on this specific date (manually set)
    if (availability && availability.unavailableDates.includes(dateString)) return false;
    
    // Check if employee is assigned to any project on this date
    const assignedProjects = assignments.filter(a => a.employeeIds.includes(employeeId));
    for (const assignment of assignedProjects) {
      if (assignment.startDate && assignment.endDate) {
        const startDate = new Date(assignment.startDate);
        const endDate = new Date(assignment.endDate);
        const checkDate = new Date(dateString);
        
        if (checkDate >= startDate && checkDate <= endDate) {
          return false;
        }
      }
    }
    
    return true;
  };

  const toggleEmployeeAvailability = (employeeId: string, dateString: string) => {
    setEmployeeAvailability(prev => {
      const existing = prev.find(a => a.employeeId === employeeId);
      if (existing) {
        const isCurrentlyUnavailable = existing.unavailableDates.includes(dateString);
        return prev.map(a => 
          a.employeeId === employeeId
            ? {
                ...a,
                unavailableDates: isCurrentlyUnavailable
                  ? a.unavailableDates.filter(d => d !== dateString)
                  : [...a.unavailableDates, dateString]
              }
            : a
        );
      } else {
        return [...prev, { employeeId, unavailableDates: [dateString] }];
      }
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const monthName = currentMonth.toLocaleDateString('no-NO', { month: 'long', year: 'numeric' });
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Felles kalender - Ansatte tilgjengelighet</h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-gray-900 capitalize">{monthName}</span>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Calendar Header */}
        <div className="grid grid-cols-8 gap-1 mb-4">
          <div className="h-10 flex items-center justify-center text-sm font-medium text-gray-500">
            Ansatt
          </div>
          {['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'].map(day => (
            <div key={day} className="h-10 flex items-center justify-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar Body */}
        <div className="space-y-2">
          {employees.map(employee => {
            const days = [];
            
            // Empty cells for days before the first day of the month
            for (let i = 0; i < firstDay; i++) {
              days.push(<div key={`empty-${i}`} className="h-8"></div>);
            }
            
            // Days of the month
            for (let day = 1; day <= daysInMonth; day++) {
              const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
              const dateString = formatDateString(date);
              const isAvailable = isEmployeeAvailable(employee.id, dateString);
              const isToday = dateString === formatDateString(new Date());
              
              days.push(
                <button
                  key={day}
                  onClick={() => toggleEmployeeAvailability(employee.id, dateString)}
                  className={`h-8 w-full rounded text-xs font-medium transition-colors relative ${
                    isToday ? 'ring-1 ring-blue-500' : ''
                  } ${
                    isAvailable === 'vacation'
                      ? 'bg-yellow-200 text-yellow-800 cursor-default'
                      : isAvailable === 'sick'
                        ? 'bg-red-200 text-red-800 cursor-default'
                        : isAvailable 
                          ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                  }`}
                  title={`${employee.name} - ${day}. ${monthName} - ${
                    isAvailable === 'vacation' ? 'På ferie' : 
                    isAvailable === 'sick' ? 'Sykefravær' :
                    isAvailable ? 'Ledig' : 'Ikke ledig'
                  }`}
                  disabled={isAvailable === 'vacation' || isAvailable === 'sick'}
                >
                  {day}
                </button>
              );
            }
            
            return (
              <div key={employee.id} className="grid grid-cols-8 gap-1 items-center">
                <div className="text-sm font-medium text-gray-900 pr-2 truncate" title={employee.name}>
                  {employee.name}
                </div>
                <div className="col-span-7 grid grid-cols-7 gap-1">
                  {days}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-100 rounded"></div>
            <span className="text-gray-600">Ledig</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-100 rounded"></div>
            <span className="text-gray-600">Ikke ledig</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-200 rounded"></div>
            <span className="text-gray-600">På ferie</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-200 rounded"></div>
            <span className="text-gray-600">Sykefravær</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Fremdriftsplan</h2>
            <p className="text-gray-600">Oversikt over prosjekter og ansatte tildelinger</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>{showCalendar ? 'Skjul kalender' : 'Vis kalender'}</span>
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

        {/* Available Employees Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Users className="w-6 h-6 text-green-600" />
            <h3 className="text-xl font-semibold text-gray-900">Ledige ansatte</h3>
          </div>
          
          {availableEmployees.length === 0 ? (
            <p className="text-gray-500">Alle ansatte er tildelt aktive prosjekter</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {availableEmployees.map(employee => (
                <span
                  key={employee.id}
                  className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                >
                  {employee.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Calendar Section */}
        {showCalendar && (
          <div className="mb-8">
            {renderCalendar()}
          </div>
        )}

        {/* Projects Timeline */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-900">Prosjekt tidslinje</h3>
          
          {allProjects.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen prosjekter med datoer funnet</p>
              <p className="text-gray-400 text-sm">Legg til start- og sluttdatoer på prosjektene for å se fremdriftsplanen</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allProjects.map(project => {
                const assignedEmployees = getProjectAssignment(project.id);
                
                return (
                  <div
                    key={project.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="text-lg font-semibold text-gray-900">{project.name}</h4>
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${getStatusColor(project.status)}`}></div>
                            <span className="text-sm text-gray-600">{getStatusLabel(project.status)}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-green-600" />
                            <span>Start: {formatDate(project.start_date)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-red-600" />
                            <span>Slutt: {formatDate(project.end_date)}</span>
                          </div>
                        </div>

                        {project.customer_name && (
                          <p className="text-sm text-gray-600 mb-3">Kunde: {project.customer_name}</p>
                        )}
                      </div>
                      
                      <button
                        onClick={() => openAssignModal(project)}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                      >
                        <Users className="w-4 h-4" />
                        <span>Tildel ansatte</span>
                      </button>
                    </div>

                    {/* Assigned Employees */}
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Tildelte ansatte:</h5>
                      {assignedEmployees.length === 0 ? (
                        <p className="text-sm text-gray-500">Ingen ansatte tildelt</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {assignedEmployees.map(empId => (
                            <span
                              key={empId}
                              className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                            >
                              {getEmployeeName(empId)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Assignment Modal */}
      {showAssignModal && selectedProject && (
        <AssignEmployeesModal
          project={selectedProject}
          employees={employees}
          currentAssignments={getProjectAssignment(selectedProject.id)}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedProject(null);
          }}
          onAssign={(employeeIds) => {
            handleAssignEmployees(selectedProject.id, employeeIds);
            setShowAssignModal(false);
            setSelectedProject(null);
          }}
        />
      )}
    </>
  );
}

interface AssignEmployeesModalProps {
  project: Project;
  employees: Employee[];
  currentAssignments: string[];
  onClose: () => void;
  onAssign: (employeeIds: string[]) => void;
}

function AssignEmployeesModal({ 
  project, 
  employees, 
  currentAssignments, 
  onClose, 
  onAssign 
}: AssignEmployeesModalProps) {
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>(currentAssignments);

  const handleToggleEmployee = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSubmit = () => {
    onAssign(selectedEmployees);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Tildel ansatte</h3>
            <p className="text-sm text-gray-600">{project.name}</p>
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