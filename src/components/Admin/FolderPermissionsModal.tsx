import React, { useState, useEffect } from 'react';
import { X, Shield, Eye, Plus, Edit, Trash2, User } from 'lucide-react';
import { useAccessControl, FolderPermission } from '../../hooks/useAccessControl';
import { useMasterUser } from '../../hooks/useMasterUser';

interface FolderPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVAILABLE_FOLDERS = [
  { id: 'prosjekter', name: 'Prosjekter' },
  { id: 'fremdrift', name: 'Fremdrift plan' },
  { id: 'ferie', name: 'Ferie plan' },
  { id: 'hms', name: 'Bedrift HMS' },
  { id: 'ansatte', name: 'Ansatte' },
  { id: 'budsjett', name: 'Driftsbudsjett' },
  { id: 'budsjett-kvartal', name: 'Budsjett kvartal' },
  { id: 'likviditetsbudsjett', name: 'Likviditetsbudsjett' }
];

export function FolderPermissionsModal({ isOpen, onClose }: FolderPermissionsModalProps) {
  const { setFolderPermission, getUserFolderPermissions, removeFolderPermission } = useAccessControl();
  const { managedUsers } = useMasterUser();
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [userPermissions, setUserPermissions] = useState<FolderPermission[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingFolder, setEditingFolder] = useState<string | null>(null);
  const [permissionForm, setPermissionForm] = useState({
    can_view: false,
    can_create: false,
    can_edit: false,
    can_delete: false
  });

  useEffect(() => {
    if (selectedUserId) {
      loadUserPermissions(selectedUserId);
    } else {
      setUserPermissions([]);
    }
  }, [selectedUserId]);

  const loadUserPermissions = async (userId: string) => {
    setLoading(true);
    try {
      const permissions = await getUserFolderPermissions(userId);
      setUserPermissions(permissions);
    } catch (error) {
      console.error('Error loading permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPermission = (folder: string) => {
    const existing = userPermissions.find(p => p.folder_name === folder);
    if (existing) {
      setPermissionForm({
        can_view: existing.can_view,
        can_create: existing.can_create,
        can_edit: existing.can_edit,
        can_delete: existing.can_delete
      });
    } else {
      setPermissionForm({
        can_view: false,
        can_create: false,
        can_edit: false,
        can_delete: false
      });
    }
    setEditingFolder(folder);

    setTimeout(() => {
      const element = document.getElementById(`folder-${folder}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 100);
  };

  const handleSavePermission = async () => {
    if (!selectedUserId || !editingFolder) return;

    setLoading(true);
    try {
      await setFolderPermission(selectedUserId, editingFolder, permissionForm);
      await loadUserPermissions(selectedUserId);
      setEditingFolder(null);
    } catch (error) {
      console.error('Error saving permission:', error);
      alert('Kunne ikke lagre tillatelser');
    } finally {
      setLoading(false);
    }
  };

  const getPermissionStatus = (folderId: string): FolderPermission | null => {
    return userPermissions.find(p => p.folder_name === folderId) || null;
  };

  const handleDeletePermission = async (folderId: string) => {
    if (!selectedUserId) return;
    if (!confirm(`Er du sikker på at du vil slette tilgangen til "${AVAILABLE_FOLDERS.find(f => f.id === folderId)?.name}"?`)) return;

    setLoading(true);
    try {
      await removeFolderPermission(selectedUserId, folderId);
      await loadUserPermissions(selectedUserId);
    } catch (error) {
      console.error('Error deleting permission:', error);
      alert('Kunne ikke slette tillatelsen');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-full sm:max-w-3xl lg:max-w-4xl my-8 flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Administrer Mapper Tillatelser</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-800 rounded-lg p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Velg bruker
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">-- Velg en bruker --</option>
              {managedUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.email}
                </option>
              ))}
            </select>
          </div>

          {selectedUserId && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 text-blue-800 text-sm">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium">Tillatelser per mappe</span>
                </div>
                <p className="text-blue-600 text-xs mt-1">
                  Klikk på en mappe for å redigere tillatelser
                </p>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {AVAILABLE_FOLDERS.map((folder) => {
                    const permission = getPermissionStatus(folder.id);
                    const isEditing = editingFolder === folder.id;

                    return (
                      <div
                        key={folder.id}
                        id={`folder-${folder.id}`}
                        className={`border rounded-lg transition-all ${
                          isEditing ? 'border-blue-500 shadow-lg bg-blue-50' : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div
                          className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                            isEditing ? 'cursor-default' : 'hover:bg-gray-50'
                          }`}
                          onClick={() => !isEditing && handleEditPermission(folder.id)}
                        >
                          <div className="flex items-center space-x-3">
                            <User className="w-5 h-5 text-gray-400" />
                            <span className="font-medium text-gray-900">{folder.name}</span>
                          </div>
                          {!isEditing && (
                            <div className="flex items-center gap-2">
                              {permission ? (
                                <>
                                  {permission.can_view && (
                                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                                      <Eye className="w-3 h-3 inline mr-1" />
                                      Se
                                    </span>
                                  )}
                                  {permission.can_create && (
                                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                                      <Plus className="w-3 h-3 inline mr-1" />
                                      Opprett
                                    </span>
                                  )}
                                  {permission.can_edit && (
                                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">
                                      <Edit className="w-3 h-3 inline mr-1" />
                                      Endre
                                    </span>
                                  )}
                                  {permission.can_delete && (
                                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                                      <Trash2 className="w-3 h-3 inline mr-1" />
                                      Slette
                                    </span>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeletePermission(folder.id);
                                    }}
                                    className="ml-2 p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                                    title="Slett denne tilgangen"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              ) : (
                                <span className="text-gray-400 text-sm">Ingen tilgang</span>
                              )}
                            </div>
                          )}
                        </div>

                        {isEditing && (
                          <div className="bg-white p-4 border-t border-blue-200">
                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={permissionForm.can_view}
                                  onChange={(e) => setPermissionForm({ ...permissionForm, can_view: e.target.checked })}
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">
                                  <Eye className="w-4 h-4 inline mr-1" />
                                  Kan se
                                </span>
                              </label>

                              <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={permissionForm.can_create}
                                  onChange={(e) => setPermissionForm({ ...permissionForm, can_create: e.target.checked })}
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">
                                  <Plus className="w-4 h-4 inline mr-1" />
                                  Kan opprette
                                </span>
                              </label>

                              <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={permissionForm.can_edit}
                                  onChange={(e) => setPermissionForm({ ...permissionForm, can_edit: e.target.checked })}
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">
                                  <Edit className="w-4 h-4 inline mr-1" />
                                  Kan endre
                                </span>
                              </label>

                              <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={permissionForm.can_delete}
                                  onChange={(e) => setPermissionForm({ ...permissionForm, can_delete: e.target.checked })}
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">
                                  <Trash2 className="w-4 h-4 inline mr-1" />
                                  Kan slette
                                </span>
                              </label>
                            </div>

                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => setEditingFolder(null)}
                                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                              >
                                Avbryt
                              </button>
                              <button
                                onClick={handleSavePermission}
                                disabled={loading}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                              >
                                Lagre
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Lukk
          </button>
        </div>
      </div>
    </div>
  );
}
