import React, { useState, useEffect } from 'react';
import { X, Shield, Folder, Eye, Plus, Upload, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAccessControl, SubfolderDefinition, SubfolderPermission } from '../../hooks/useAccessControl';
import { useMasterUser } from '../../hooks/useMasterUser';

interface SubfolderPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MAIN_FOLDERS = [
  { id: 'ansatte', name: 'Ansatte' },
  { id: 'hms', name: 'Bedrift HMS' },
  { id: 'prosjekter', name: 'Prosjekter' }
];

export function SubfolderPermissionsModal({ isOpen, onClose }: SubfolderPermissionsModalProps) {
  const { setSubfolderPermission, getUserSubfolderPermissions, getSubfoldersByParent, subfolderDefinitions, removeSubfolderPermission } = useAccessControl();
  const { managedUsers } = useMasterUser();
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [userSubfolderPerms, setUserSubfolderPerms] = useState<SubfolderPermission[]>([]);
  const [expandedSubfolders, setExpandedSubfolders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (selectedUserId && selectedFolder) {
      loadUserSubfolderPermissions(selectedUserId, selectedFolder);
    } else {
      setUserSubfolderPerms([]);
    }
  }, [selectedUserId, selectedFolder]);

  const loadUserSubfolderPermissions = async (userId: string, folder: string) => {
    setLoading(true);
    try {
      const permissions = await getUserSubfolderPermissions(userId, folder);
      setUserSubfolderPerms(permissions);
    } catch (error) {
      console.error('Error loading subfolder permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubfolder = (subfolderId: string) => {
    setExpandedSubfolders(prev => {
      const next = new Set(prev);
      if (next.has(subfolderId)) {
        next.delete(subfolderId);
      } else {
        next.add(subfolderId);
      }
      return next;
    });
  };

  const getPermissionForSubfolder = (subfolderId: string): SubfolderPermission | null => {
    return userSubfolderPerms.find(p => p.subfolder_id === subfolderId) || null;
  };

  const handleSavePermission = async (
    subfolderId: string,
    permissions: {
      can_view: boolean;
      can_create: boolean;
      can_upload: boolean;
      can_edit: boolean;
      can_delete: boolean;
    }
  ) => {
    if (!selectedUserId) return;

    setSaving(subfolderId);
    try {
      await setSubfolderPermission(selectedUserId, subfolderId, permissions);
      await loadUserSubfolderPermissions(selectedUserId, selectedFolder);
      setExpandedSubfolders(prev => {
        const next = new Set(prev);
        next.delete(subfolderId);
        return next;
      });
    } catch (error) {
      console.error('Error saving subfolder permission:', error);
      alert('Kunne ikke lagre tillatelser');
    } finally {
      setSaving(null);
    }
  };

  const handleDeletePermission = async (subfolder: SubfolderDefinition) => {
    if (!selectedUserId) return;
    if (!confirm(`Er du sikker på at du vil slette tilgangen til "${subfolder.subfolder_name}"?`)) return;

    setLoading(true);
    try {
      await removeSubfolderPermission(selectedUserId, subfolder.subfolder_id);
      await loadUserSubfolderPermissions(selectedUserId, selectedFolder);
    } catch (error) {
      console.error('Error deleting subfolder permission:', error);
      alert('Kunne ikke slette tillatelsen');
    } finally {
      setLoading(false);
    }
  };

  const renderSubfolderPermission = (subfolder: SubfolderDefinition) => {
    const permission = getPermissionForSubfolder(subfolder.subfolder_id);
    const isExpanded = expandedSubfolders.has(subfolder.subfolder_id);
    const isSaving = saving === subfolder.subfolder_id;

    const [localPerms, setLocalPerms] = useState({
      can_view: permission?.can_view || false,
      can_create: permission?.can_create || false,
      can_upload: permission?.can_upload || false,
      can_edit: permission?.can_edit || false,
      can_delete: permission?.can_delete || false
    });

    useEffect(() => {
      if (permission) {
        setLocalPerms({
          can_view: permission.can_view,
          can_create: permission.can_create,
          can_upload: permission.can_upload,
          can_edit: permission.can_edit,
          can_delete: permission.can_delete
        });
      }
    }, [permission]);

    return (
      <div
        key={subfolder.subfolder_id}
        className={`border rounded-lg transition-all ${
          isExpanded ? 'border-blue-500 shadow-lg bg-blue-50' : 'border-gray-200 bg-white'
        }`}
      >
        <div
          className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
            isExpanded ? 'cursor-default' : 'hover:bg-gray-50'
          }`}
          onClick={() => !isExpanded && toggleSubfolder(subfolder.subfolder_id)}
        >
          <div className="flex items-center space-x-3 flex-1">
            <Folder className="w-5 h-5 text-gray-400" />
            <div>
              <p className="font-medium text-gray-900">{subfolder.subfolder_name}</p>
              {subfolder.description && (
                <p className="text-xs text-gray-500">{subfolder.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isExpanded && permission && (
              <>
                <div className="flex items-center gap-1">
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
                  {permission.can_upload && (
                    <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">
                      <Upload className="w-3 h-3 inline mr-1" />
                      Last opp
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
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeletePermission(subfolder);
                  }}
                  className="ml-2 p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                  title="Slett denne tilgangen"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            {!isExpanded && !permission && (
              <span className="text-gray-400 text-sm">Ingen tilgang</span>
            )}
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="bg-white p-4 border-t border-blue-200">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localPerms.can_view}
                  onChange={(e) => setLocalPerms({ ...localPerms, can_view: e.target.checked })}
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
                  checked={localPerms.can_create}
                  onChange={(e) => setLocalPerms({ ...localPerms, can_create: e.target.checked })}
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
                  checked={localPerms.can_upload}
                  onChange={(e) => setLocalPerms({ ...localPerms, can_upload: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  <Upload className="w-4 h-4 inline mr-1" />
                  Kan laste opp
                </span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localPerms.can_edit}
                  onChange={(e) => setLocalPerms({ ...localPerms, can_edit: e.target.checked })}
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
                  checked={localPerms.can_delete}
                  onChange={(e) => setLocalPerms({ ...localPerms, can_delete: e.target.checked })}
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
                onClick={() => toggleSubfolder(subfolder.subfolder_id)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                disabled={isSaving}
              >
                Avbryt
              </button>
              <button
                onClick={() => handleSavePermission(subfolder.subfolder_id, localPerms)}
                disabled={isSaving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Lagrer...' : 'Lagre'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  const subfolders = selectedFolder ? getSubfoldersByParent(selectedFolder) : [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-full sm:max-w-3xl lg:max-w-4xl my-8 flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Administrer Undermappe Tillatelser</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-800 rounded-lg p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Velg bruker
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => {
                  setSelectedUserId(e.target.value);
                  setExpandedSubfolders(new Set());
                }}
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Velg hovedmappe
              </label>
              <select
                value={selectedFolder}
                onChange={(e) => {
                  setSelectedFolder(e.target.value);
                  setExpandedSubfolders(new Set());
                }}
                disabled={!selectedUserId}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">-- Velg en mappe --</option>
                {MAIN_FOLDERS.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedUserId && selectedFolder && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 text-blue-800 text-sm">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium">Undermapper tillatelser</span>
                </div>
                <p className="text-blue-600 text-xs mt-1">
                  Klikk på en undermappe for å redigere tillatelser
                </p>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : subfolders.length > 0 ? (
                <div className="space-y-3">
                  {subfolders.map(renderSubfolderPermission)}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Ingen undermapper funnet for denne mappen
                </div>
              )}
            </div>
          )}

          {(!selectedUserId || !selectedFolder) && (
            <div className="text-center py-12 text-gray-500">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p>Velg bruker og hovedmappe for å administrere tillatelser</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
