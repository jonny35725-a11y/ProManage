import React, { useState } from 'react';
import { X, Users, Shield, Clock, UserCheck, UserX, Settings, CheckCircle, XCircle, Eye } from 'lucide-react';
import { useAccessControl } from '../../hooks/useAccessControl';
import { useMasterUser } from '../../hooks/useMasterUser';

interface AccessControlModalProps {
  onClose: () => void;
}

export function AccessControlModal({ onClose }: AccessControlModalProps) {
  const [activeTab, setActiveTab] = useState<'requests' | 'permissions' | 'blocked'>('requests');
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedUserEmail, setSelectedUserEmail] = useState<string>('');
  const [selectedUserName, setSelectedUserName] = useState<string>('');
  const [editingName, setEditingName] = useState<string>('');
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [permissionNotes, setPermissionNotes] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [loading, setLoading] = useState(false);

  const { isMasterUser } = useMasterUser();
  const {
    accessRequests,
    userPermissions,
    blockedUsers,
    approveAccessRequest,
    rejectAccessRequest,
    updateUserPermissions,
    blockUser,
    unblockUser,
    removeUserAccess,
    updateUserName
  } = useAccessControl();

  const availableFolders = [
    'prosjekter',
    'fremdrift',
    'ferie',
    'hms',
    'ansatte',
    'budsjett'
  ];

  const folderLabels: { [key: string]: string } = {
    'prosjekter': 'Prosjekter',
    'fremdrift': 'Fremdriftsplan',
    'ferie': 'Ferieplan',
    'hms': 'Bedrift HMS',
    'ansatte': 'Ansatte',
    'budsjett': 'Budsjett'
  };

  if (!isMasterUser) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-md text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Ingen tilgang</h3>
          <p className="text-gray-600 mb-4">
            Du må være master bruker for å administrere tilganger.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Lukk
          </button>
        </div>
      </div>
    );
  }

  const handleApproveRequest = async (requestId: string, requestedFolders: string[]) => {
    setLoading(true);
    try {
      await approveAccessRequest(requestId, requestedFolders);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved godkjenning av forespørsel');
    } finally {
      setLoading(false);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    setLoading(true);
    try {
      await rejectAccessRequest(requestId);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved avvisning av forespørsel');
    } finally {
      setLoading(false);
    }
  };

  const handleEditPermissions = (userId: string, userEmail: string, currentFolders: string[]) => {
    setSelectedUserId(userId);
    setSelectedUserEmail(userEmail);
    setSelectedFolders(currentFolders);
    setShowPermissionModal(true);
  };

  const handleSavePermissions = async () => {
    if (!selectedUserId) return;

    setLoading(true);
    try {
      await updateUserPermissions(selectedUserId, selectedFolders, permissionNotes);
      setShowPermissionModal(false);
      setSelectedUserId('');
      setSelectedUserEmail('');
      setSelectedFolders([]);
      setPermissionNotes('');
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved oppdatering av tilganger');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId: string, userEmail: string) => {
    const reason = prompt(`Årsak for blokkering av ${userEmail}:`);
    if (reason === null) return; // User cancelled

    setLoading(true);
    try {
      await blockUser(userId, reason);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved blokkering av bruker');
    } finally {
      setLoading(false);
    }
  };

  const handleUnblockUser = async (userId: string) => {
    if (!confirm('Er du sikker på at du vil oppheve blokkeringen?')) return;

    setLoading(true);
    try {
      await unblockUser(userId);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved opphevelse av blokkering');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAccess = async (userId: string, userEmail: string) => {
    if (!confirm(`Er du sikker på at du vil fjerne all tilgang for ${userEmail}?`)) return;

    setLoading(true);
    try {
      await removeUserAccess(userId);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved fjerning av tilgang');
    } finally {
      setLoading(false);
    }
  };

  const toggleFolder = (folder: string) => {
    setSelectedFolders(prev =>
      prev.includes(folder)
        ? prev.filter(f => f !== folder)
        : [...prev, folder]
    );
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Tilgangskontroll</h3>
                <p className="text-sm text-gray-600">Administrer brukertilganger og forespørsler</p>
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
              onClick={() => setActiveTab('requests')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Forespørsler ({accessRequests.filter(r => r.status === 'pending').length})</span>
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'permissions'
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Aktive tilganger ({userPermissions.filter(p => !p.is_blocked).length})</span>
            </button>
            <button
              onClick={() => setActiveTab('blocked')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'blocked'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserX className="w-4 h-4" />
              <span>Blokkerte ({blockedUsers.length})</span>
            </button>
          </div>

          {/* Access Requests Tab */}
          {activeTab === 'requests' && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Ventende forespørsler</h4>
              
              {accessRequests.filter(r => r.status === 'pending').length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Ingen ventende forespørsler</p>
                  <p className="text-gray-400 text-sm">Nye forespørsler vil vises her</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {accessRequests.filter(r => r.status === 'pending').map((request) => (
                    <div
                      key={request.id}
                      className="bg-orange-50 border border-orange-200 rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h5 className="font-semibold text-gray-900">{request.email}</h5>
                          <p className="text-sm text-gray-600">
                            Forespurt: {new Date(request.requested_at).toLocaleDateString('no-NO')}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleApproveRequest(request.id, request.requested_folders)}
                            disabled={loading}
                            className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Godkjenn</span>
                          </button>
                          <button
                            onClick={() => handleRejectRequest(request.id)}
                            disabled={loading}
                            className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Avvis</span>
                          </button>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <h6 className="font-medium text-gray-700 mb-2">Forespurte mapper:</h6>
                        <div className="flex flex-wrap gap-2">
                          {request.requested_folders.map(folder => (
                            <span
                              key={folder}
                              className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium"
                            >
                              {folderLabels[folder] || folder}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {request.message && (
                        <div>
                          <h6 className="font-medium text-gray-700 mb-1">Melding:</h6>
                          <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                            {request.message}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* User Permissions Tab */}
          {activeTab === 'permissions' && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Aktive brukertilganger</h4>
              
              {userPermissions.filter(p => !p.is_blocked).length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Ingen aktive brukertilganger</p>
                  <p className="text-gray-400 text-sm">Godkjente brukere vil vises her</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userPermissions.filter(p => !p.is_blocked).map((permission) => (
                    <div
                      key={permission.id}
                      className="bg-green-50 border border-green-200 rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-semibold text-gray-900">{(permission as any).user_name || permission.user_email}</h5>
                            <button
                              onClick={() => {
                                setSelectedUserId(permission.user_id);
                                setSelectedUserName((permission as any).user_name || '');
                                setEditingName((permission as any).user_name || '');
                                setShowNameModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-700 text-xs"
                            >
                              ✏️ Rediger navn
                            </button>
                          </div>
                          <p className="text-sm text-gray-500">{permission.user_email}</p>
                          <p className="text-sm text-gray-600">
                            Tilgang gitt: {new Date(permission.created_at).toLocaleDateString('no-NO')}
                          </p>
                          {permission.updated_at !== permission.created_at && (
                            <p className="text-sm text-gray-500">
                              Sist oppdatert: {new Date(permission.updated_at).toLocaleDateString('no-NO')}
                            </p>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditPermissions(permission.user_id, permission.user_email!, permission.allowed_folders)}
                            className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                          >
                            <Settings className="w-4 h-4" />
                            <span>Rediger</span>
                          </button>
                          <button
                            onClick={() => handleBlockUser(permission.user_id, permission.user_email!)}
                            className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                          >
                            <UserX className="w-4 h-4" />
                            <span>Blokker</span>
                          </button>
                          <button
                            onClick={() => handleRemoveAccess(permission.user_id, permission.user_email!)}
                            className="flex items-center space-x-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                          >
                            <X className="w-4 h-4" />
                            <span>Fjern</span>
                          </button>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <h6 className="font-medium text-gray-700 mb-2">Tilgang til mapper:</h6>
                        <div className="flex flex-wrap gap-2">
                          {permission.allowed_folders.length === 0 ? (
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                              Ingen tilganger
                            </span>
                          ) : (
                            permission.allowed_folders.map(folder => (
                              <span
                                key={folder}
                                className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium"
                              >
                                {folderLabels[folder] || folder}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      
                      {permission.notes && (
                        <div>
                          <h6 className="font-medium text-gray-700 mb-1">Merknader:</h6>
                          <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                            {permission.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Blocked Users Tab */}
          {activeTab === 'blocked' && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Blokkerte brukere</h4>
              
              {blockedUsers.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <UserX className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Ingen blokkerte brukere</p>
                  <p className="text-gray-400 text-sm">Blokkerte brukere vil vises her</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {blockedUsers.map((blocked) => (
                    <div
                      key={blocked.id}
                      className="bg-red-50 border border-red-200 rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h5 className="font-semibold text-gray-900">{blocked.user_email}</h5>
                          <p className="text-sm text-gray-600">
                            Blokkert: {new Date(blocked.blocked_at).toLocaleDateString('no-NO')}
                          </p>
                        </div>
                        <button
                          onClick={() => handleUnblockUser(blocked.user_id)}
                          disabled={loading}
                          className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                        >
                          <UserCheck className="w-4 h-4" />
                          <span>Opphev blokkering</span>
                        </button>
                      </div>
                      
                      {blocked.reason && (
                        <div>
                          <h6 className="font-medium text-gray-700 mb-1">Årsak:</h6>
                          <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                            {blocked.reason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Summary Statistics */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-4">Sammendrag</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600">Ventende forespørsler</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {accessRequests.filter(r => r.status === 'pending').length}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600">Aktive brukere</p>
                    <p className="text-2xl font-bold text-green-700">
                      {userPermissions.filter(p => !p.is_blocked).length}
                    </p>
                  </div>
                  <UserCheck className="w-8 h-8 text-green-600" />
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-red-600">Blokkerte brukere</p>
                    <p className="text-2xl font-bold text-red-700">{blockedUsers.length}</p>
                  </div>
                  <UserX className="w-8 h-8 text-red-600" />
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">Totalt behandlet</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {accessRequests.filter(r => r.status !== 'pending').length}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permission Edit Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4" style={{ zIndex: 60 }}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Rediger tilganger</h3>
                <p className="text-sm text-gray-600">{selectedUserEmail}</p>
              </div>
              <button
                onClick={() => setShowPermissionModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Velg tilgjengelige mapper:</h4>
                <div className="space-y-2">
                  {availableFolders.map(folder => (
                    <label
                      key={folder}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFolders.includes(folder)}
                        onChange={() => toggleFolder(folder)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="font-medium text-gray-900">{folderLabels[folder]}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Merknader
                </label>
                <textarea
                  value={permissionNotes}
                  onChange={(e) => setPermissionNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ytterligere merknader om tilgangene..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowPermissionModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Avbryt
                </button>
                <button
                  onClick={handleSavePermissions}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                >
                  {loading ? 'Lagrer...' : 'Lagre tilganger'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNameModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Rediger brukernavn</h3>
                <button
                  onClick={() => setShowNameModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Navn
                </label>
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Skriv inn navn..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowNameModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Avbryt
                </button>
                <button
                  onClick={async () => {
                    setLoading(true);
                    try {
                      await updateUserName(selectedUserId, editingName);
                      setShowNameModal(false);
                    } catch (error: any) {
                      alert(error.message || 'En feil oppstod ved oppdatering av navn');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                >
                  {loading ? 'Lagrer...' : 'Lagre navn'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}