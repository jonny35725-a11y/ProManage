import React, { useState, useEffect } from 'react';
import { X, Mail, Eye, CreditCard as Edit, Trash2, Plus } from 'lucide-react';
import { useProjectSharing } from '../../hooks/useProjectSharing';
import { Project } from '../../types';
import { supabase } from '../../lib/supabase';

interface ShareProjectModalProps {
  project: Project;
  onClose: () => void;
}

interface Employee {
  id: string;
  email: string;
  name: string;
}

export function ShareProjectModal({ project, onClose }: ShareProjectModalProps) {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [permissions, setPermissions] = useState<'read' | 'write'>('read');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);

  const { shares, shareProject, removeShare, updatePermissions } = useProjectSharing(project.id);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: currentUser } = await supabase
          .from('users')
          .select('company_id')
          .eq('id', user.id)
          .single();

        if (!currentUser?.company_id) return;

        const { data: employeeList, error: employeeError } = await supabase
          .from('users')
          .select('id, email, name')
          .eq('company_id', currentUser.company_id)
          .neq('id', user.id);

        if (employeeError) throw employeeError;
        setEmployees(employeeList || []);
      } catch (err) {
        console.error('Error fetching employees:', err);
      }
    };

    fetchEmployees();
  }, []);

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    setLoading(true);
    setError('');

    try {
      const selectedEmployee = employees.find(emp => emp.id === selectedUserId);
      if (!selectedEmployee) throw new Error('Employee not found');

      await shareProject(selectedEmployee.email, permissions);
      setSelectedUserId('');
      setPermissions('read');
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved deling av prosjekt');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveShare = async (shareId: string) => {
    if (confirm('Er du sikker på at du vil fjerne tilgangen for denne brukeren?')) {
      try {
        await removeShare(shareId);
      } catch (err) {
        console.error('Error removing share:', err);
      }
    }
  };

  const handleUpdatePermissions = async (shareId: string, newPermissions: 'read' | 'write') => {
    try {
      await updatePermissions(shareId, newPermissions);
    } catch (err) {
      console.error('Error updating permissions:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            Del prosjekt: {project.name}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add new share form */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-4">
            <Plus className="w-5 h-5 text-blue-600" />
            <h4 className="font-medium text-blue-900">Legg til ny bruker</h4>
          </div>
          
          <form onSubmit={handleShare} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Velg ansatt
              </label>
              {employees.length === 0 ? (
                <p className="text-sm text-gray-500 py-2">
                  Ingen andre ansatte registrert i bedriften
                </p>
              ) : (
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Velg en ansatt...</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name || employee.email}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tilgangsnivå
              </label>
              <select
                value={permissions}
                onChange={(e) => setPermissions(e.target.value as 'read' | 'write')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="read">Kun visning</option>
                <option value="write">Kan laste opp dokumenter</option>
              </select>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || employees.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Deler...' : 'Del prosjekt'}
            </button>
          </form>
        </div>

        {/* Existing shares */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">
            Delte tilganger ({shares.length})
          </h4>
          
          {shares.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              Prosjektet er ikke delt med noen ennå
            </p>
          ) : (
            <div className="space-y-3">
              {shares.map((share) => (
                <div
                  key={share.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{share.shared_with_email}</p>
                      <p className="text-sm text-gray-500">
                        Delt {new Date(share.created_at).toLocaleDateString('no-NO')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <select
                      value={share.permissions}
                      onChange={(e) => handleUpdatePermissions(share.id, e.target.value as 'read' | 'write')}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="read">Kun visning</option>
                      <option value="write">Kan laste opp</option>
                    </select>
                    
                    <button
                      onClick={() => handleRemoveShare(share.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}