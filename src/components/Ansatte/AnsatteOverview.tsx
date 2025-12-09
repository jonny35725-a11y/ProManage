import React, { useState, useEffect } from 'react';
import { Users, ArrowLeft, Plus, Mail, Trash2 } from 'lucide-react';
import { FolderCard } from '../Dashboard/FolderCard';
import { BulkEmailModal } from './BulkEmailModal';
import { EmployeeDetailsModal } from './EmployeeDetailsModal';
import { supabase } from '../../lib/supabase';
import { useMasterUser } from '../../hooks/useMasterUser';

interface AnsatteOverviewProps {
  onNavigate: (path: string) => void;
  onBack?: () => void;
  onCreateEmployee?: () => void;
  onDeleteEmployee?: (employeeId: string) => void;
}

export function AnsatteOverview({ onNavigate, onBack, onCreateEmployee, onDeleteEmployee }: AnsatteOverviewProps) {
  const { isMasterUser } = useMasterUser();
  const [showBulkEmailModal, setShowBulkEmailModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showEmployeeDetails, setShowEmployeeDetails] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();

    const channel = supabase
      .channel('employees-changes')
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

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setEmployees(data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const mockEmployees = [
    { 
      id: '1', 
      name: 'John Doe', 
      email: 'john.doe@firma.no',
      phone: '+47 123 45 678',
      address: 'Storgata 15, 0123 Oslo',
      emergencyPhone: '+47 987 65 432',
      positions: ['Daglig leder', 'Prosjekt leder'],
      startDate: '2020-03-15',
      birthDate: '1985-06-20',
      employeeNumber: 'EMP001'
    },
    { 
      id: '2', 
      name: 'Jane Smith', 
      email: 'jane.smith@firma.no',
      phone: '+47 234 56 789',
      address: 'Lillegata 8, 0456 Oslo',
      emergencyPhone: '+47 876 54 321',
      positions: ['Byggeleder', 'Verneombud'],
      startDate: '2019-08-01',
      birthDate: '1990-12-10',
      employeeNumber: 'EMP002'
    },
    { 
      id: '3', 
      name: 'Erik Hansen', 
      email: 'erik.hansen@firma.no',
      phone: '+47 345 67 890',
      address: 'Bygata 22, 0789 Oslo',
      positions: ['Lærling'],
      startDate: '2023-01-10',
      birthDate: '2000-04-15',
      employeeNumber: 'EMP003'
    }
  ];

  const displayEmployees = employees.length > 0 ? employees : mockEmployees;

  const handleSendBulkEmail = async (subject: string, message: string, recipients: string[]) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Du må være innlogget for å sende e-poster');
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-bulk-email`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject,
          message,
          recipients
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Kunne ikke sende e-poster');
      }

      alert(`E-post "${subject}" sendt til ${result.sent} av ${result.total} ansatte!`);
    } catch (error) {
      console.error('Error sending bulk email:', error);
      alert(`Feil ved sending av e-post: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    }
  };

  const handleDeleteEmployee = async (employeeId: string, employeeName: string) => {
    if (confirm(`Er du sikker på at du vil slette ansatt "${employeeName}"? Denne handlingen kan ikke angres.`)) {
      try {
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', employeeId);

        if (error) throw error;

        await fetchEmployees();

        if (onDeleteEmployee) {
          onDeleteEmployee(employeeId);
        }
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Kunne ikke slette ansatt');
      }
    }
  };

  const handleEmployeeClick = (employee: any) => {
    setSelectedEmployee(employee);
    setShowEmployeeDetails(true);
  };

  const handleEditEmployee = (employee: any) => {
    // TODO: Implement employee editing
    console.log('Edit employee:', employee);
    setShowEmployeeDetails(false);
  };
  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Ansatte</h2>
          <p className="text-gray-600">Administrer ansatte og deres dokumenter</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {isMasterUser && (
            <button
              onClick={() => setShowBulkEmailModal(true)}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Send fellesmail</span>
            </button>
          )}
          
          {onCreateEmployee && (
            <>
              <button
                onClick={() => fetchEmployees()}
                className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                title="Oppdater listen"
              >
                <span>🔄</span>
              </button>
              <button
                onClick={onCreateEmployee}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Ny Ansatt</span>
              </button>
            </>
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
        {loading ? (
          <div className="col-span-full text-center py-8 text-gray-500">Laster ansatte...</div>
        ) : displayEmployees.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">Ingen ansatte registrert ennå</div>
        ) : displayEmployees.map((employee) => (
          <div key={employee.id} className="relative group">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer group">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {employee.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {employee.positions && employee.positions.length > 0 
                      ? employee.positions.join(', ') 
                      : 'Ansatt'
                    }
                  </p>
                  <p className="text-xs text-gray-500">{employee.email}</p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEmployeeClick(employee)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                >
                  Se detaljer
                </button>
                <button
                  onClick={() => onNavigate(`ansatte/${employee.name}`)}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                >
                  Dokumenter
                </button>
              </div>
            </div>
            <button
              onClick={() => handleDeleteEmployee(employee.id, employee.name)}
              className="absolute top-2 right-2 p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm"
              title={`Slett ${employee.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      </div>
      
      {showBulkEmailModal && (
        <BulkEmailModal
          employees={employees}
          onClose={() => setShowBulkEmailModal(false)}
          onSend={handleSendBulkEmail}
        />
      )}
      
      {showEmployeeDetails && selectedEmployee && (
        <EmployeeDetailsModal
          employee={selectedEmployee}
          onClose={() => setShowEmployeeDetails(false)}
          onEdit={handleEditEmployee}
        />
      )}
    </>
  );
}