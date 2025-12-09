import React, { useState } from 'react';
import { X, Users, Plus, Mail, Trash2, UserCheck, Clock, AlertCircle } from 'lucide-react';
import { useMasterUser } from '../../hooks/useMasterUser';
import { useCompany } from '../../hooks/useCompany';

interface UserManagementModalProps {
  onClose: () => void;
}

export function UserManagementModal({ onClose }: UserManagementModalProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'invitations'>('users');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'owner' | 'member'>('member');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { managedUsers, invitations, createUserDirectly, deleteUser, inviteUser, cancelInvitation } = useMasterUser();
  const { company } = useCompany();

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    setError('');

    try {
      await createUserDirectly(email.trim(), password.trim(), company?.id, role);
      setEmail('');
      setPassword('');
      setRole('member');
      setShowCreateForm(false);
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved opprettelse av bruker');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');

    try {
      await inviteUser(email.trim(), company?.id, role);
      setEmail('');
      setRole('member');
      setShowCreateForm(false);
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved sending av invitasjon');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (confirm(`Er du sikker på at du vil slette brukeren "${userEmail}"? Denne handlingen kan ikke angres.`)) {
      try {
        await deleteUser(userId);
      } catch (err: any) {
        alert(err.message || 'En feil oppstod ved sletting av bruker');
      }
    }
  };

  const handleCancelInvitation = async (invitationId: string, email: string) => {
    if (confirm(`Er du sikker på at du vil kansellere invitasjonen til "${email}"?`)) {
      try {
        await cancelInvitation(invitationId);
      } catch (err: any) {
        alert(err.message || 'En feil oppstod ved kansellering av invitasjon');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-full sm:max-w-3xl lg:max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Brukeradministrasjon</h3>
              <p className="text-sm text-gray-600">Administrer brukere og invitasjoner</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Brukere ({managedUsers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('invitations')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'invitations'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Invitasjoner ({invitations.length})</span>
          </button>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-semibold text-gray-900">Registrerte brukere</h4>
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Ny bruker</span>
              </button>
            </div>

            {managedUsers.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">Ingen brukere opprettet ennå</p>
                <p className="text-gray-400 text-sm mb-4">Opprett den første brukeren</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Opprett bruker
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {managedUsers.map((managedUser) => (
                  <div
                    key={managedUser.id}
                    className="bg-gray-50 rounded-lg p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <UserCheck className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{managedUser.email}</p>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <span className="capitalize">{managedUser.role}</span>
                          <span>•</span>
                          <span>Opprettet: {new Date(managedUser.created_at).toLocaleDateString('no-NO')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteUser(managedUser.id, managedUser.email)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Invitations Tab */}
        {activeTab === 'invitations' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-semibold text-gray-900">Ventende invitasjoner</h4>
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Send invitasjon</span>
              </button>
            </div>

            {invitations.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">Ingen ventende invitasjoner</p>
                <p className="text-gray-400 text-sm mb-4">Send den første invitasjonen</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Send invitasjon
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {invitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <Clock className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{invitation.email}</p>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <span className="capitalize">{invitation.role}</span>
                          <span>•</span>
                          <span>Sendt: {new Date(invitation.created_at).toLocaleDateString('no-NO')}</span>
                          <span>•</span>
                          <span>Utløper: {new Date(invitation.expires_at).toLocaleDateString('no-NO')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleCancelInvitation(invitation.id, invitation.email)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create Form Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  {activeTab === 'users' ? 'Opprett ny bruker' : 'Send invitasjon'}
                </h3>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={activeTab === 'users' ? handleCreateUser : handleInviteUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-postadresse *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="bruker@email.no"
                      pattern="[a-zA-Z0-9._%+\-æøåÆØÅ]+@[a-zA-Z0-9.\-æøåÆØÅ]+\.[a-zA-Z]{2,}"
                      title="Vennligst oppgi en gyldig e-postadresse (norske tegn er tillatt)"
                      required
                    />
                  </div>
                </div>

                {activeTab === 'users' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Midlertidig passord *
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Midlertidig passord"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Brukeren kan endre passordet etter første innlogging
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rolle *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'owner' | 'member')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="member">Medlem</option>
                    <option value="owner">Eier</option>
                  </select>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                    {error}
                  </div>
                )}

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
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                  >
                    {loading ? 'Oppretter...' : (activeTab === 'users' ? 'Opprett bruker' : 'Send invitasjon')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Aktive brukere</p>
                  <p className="text-2xl font-bold text-blue-700">{managedUsers.length}</p>
                </div>
                <UserCheck className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600">Ventende invitasjoner</p>
                  <p className="text-2xl font-bold text-orange-700">{invitations.length}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Totalt brukere</p>
                  <p className="text-2xl font-bold text-green-700">{managedUsers.length + invitations.length}</p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}