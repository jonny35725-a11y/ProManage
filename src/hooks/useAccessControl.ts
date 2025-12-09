import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export interface AccessRequest {
  id: string;
  user_id: string;
  email: string;
  requested_folders: string[];
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  created_at: string;
}

export interface UserPermission {
  id: string;
  user_id: string;
  granted_by: string;
  allowed_folders: string[];
  is_blocked: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  user_email?: string;
}

export interface FolderPermission {
  id: string;
  user_id: string;
  folder_name: string;
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
  granted_by: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BlockedUser {
  id: string;
  user_id: string;
  blocked_by: string;
  reason?: string;
  blocked_at: string;
  user_email?: string;
}

export interface SubfolderDefinition {
  id: string;
  parent_folder: string;
  subfolder_id: string;
  subfolder_name: string;
  description?: string;
  created_at: string;
}

export interface SubfolderPermission {
  id: string;
  user_id: string;
  subfolder_id: string;
  can_view: boolean;
  can_create: boolean;
  can_upload: boolean;
  can_edit: boolean;
  can_delete: boolean;
  created_at: string;
  updated_at: string;
}

export function useAccessControl() {
  const { user } = useAuth();
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [userPermissions, setUserPermissions] = useState<UserPermission[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [userAccess, setUserAccess] = useState<string[]>([]);
  const [folderPermissions, setFolderPermissions] = useState<FolderPermission[]>([]);
  const [subfolderDefinitions, setSubfolderDefinitions] = useState<SubfolderDefinition[]>([]);
  const [subfolderPermissions, setSubfolderPermissions] = useState<SubfolderPermission[]>([]);
  const [isBlocked, setIsBlocked] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAccessRequests = async () => {
    if (!user || !isSupabaseConfigured()) {
      setAccessRequests([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_access_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching access requests:', error);
        return;
      }

      setAccessRequests(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchUserPermissions = async () => {
    if (!user || !isSupabaseConfigured()) {
      setUserPermissions([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_permissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user permissions:', error);
        return;
      }

      const permissionsWithEmail = await Promise.all(
        (data || []).map(async (permission) => {
          try {
            const { data: userData } = await supabase
              .from('users')
              .select('email, name')
              .eq('id', permission.user_id)
              .maybeSingle();

            return {
              ...permission,
              user_email: userData?.email || 'Unknown',
              user_name: userData?.name || userData?.email || 'Unknown'
            };
          } catch {
            return {
              ...permission,
              user_email: 'Unknown',
              user_name: 'Unknown'
            };
          }
        })
      );

      setUserPermissions(permissionsWithEmail);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchBlockedUsers = async () => {
    if (!user || !isSupabaseConfigured()) {
      setBlockedUsers([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('blocked_users')
        .select('*')
        .order('blocked_at', { ascending: false });

      if (error) {
        console.error('Error fetching blocked users:', error);
        return;
      }

      const blockedWithEmail = await Promise.all(
        (data || []).map(async (blocked) => {
          try {
            const { data: userData } = await supabase
              .from('users')
              .select('email')
              .eq('id', blocked.user_id)
              .maybeSingle();

            return {
              ...blocked,
              user_email: userData?.email || 'Unknown'
            };
          } catch {
            return {
              ...blocked,
              user_email: 'Unknown'
            };
          }
        })
      );

      setBlockedUsers(blockedWithEmail);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchUserAccess = async () => {
    if (!user || !isSupabaseConfigured()) {
      setUserAccess([]);
      setFolderPermissions([]);
      setIsBlocked(false);
      setLoading(false);
      return;
    }

    try {
      // Check if user is blocked
      const { data: blockedData } = await supabase
        .from('blocked_users')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (blockedData) {
        setIsBlocked(true);
        setUserAccess([]);
        setFolderPermissions([]);
        setLoading(false);
        return;
      }

      // Get folder permissions
      const { data: folderPerms, error: folderError } = await supabase
        .from('folder_permissions')
        .select('*')
        .eq('user_id', user.id);

      if (folderError) {
        console.error('Error fetching folder permissions:', folderError);
      } else {
        setFolderPermissions(folderPerms || []);
        // Extract folders with view access for backwards compatibility
        const viewableFolders = (folderPerms || []).filter(p => p.can_view).map(p => p.folder_name);
        setUserAccess(viewableFolders);
      }

      // Still check old user_permissions for is_blocked
      const { data: permissionData } = await supabase
        .from('user_permissions')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (permissionData) {
        setIsBlocked(permissionData.is_blocked);
      } else {
        setIsBlocked(false);
      }
    } catch (error) {
      console.error('Error fetching user access:', error);
      setUserAccess([]);
      setFolderPermissions([]);
      setIsBlocked(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessRequests();
    fetchUserPermissions();
    fetchBlockedUsers();
    fetchUserAccess();
  }, [user?.id]);

  const requestAccess = async (folders: string[], message?: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { data, error } = await supabase
        .from('user_access_requests')
        .insert([{
          user_id: user.id,
          email: user.email!,
          requested_folders: folders,
          message
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      await fetchAccessRequests();
      return data;
    } catch (error) {
      console.error('Error requesting access:', error);
      throw error;
    }
  };

  const approveAccessRequest = async (requestId: string, folders: string[]) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { data: request, error: requestError } = await supabase
        .from('user_access_requests')
        .select('*')
        .eq('id', requestId)
        .single();

      if (requestError || !request) {
        throw new Error('Access request not found');
      }

      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('id', request.user_id)
        .maybeSingle();

      if (!existingUser) {
        const { error: userCreateError } = await supabase
          .from('users')
          .insert({
            id: request.user_id,
            email: request.email,
            role: 'member',
            is_master: false
          });

        if (userCreateError) {
          console.error('Error creating user profile:', userCreateError);
        }
      }

      const { error: updateError } = await supabase
        .from('user_access_requests')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id
        })
        .eq('id', requestId);

      if (updateError) {
        throw updateError;
      }

      const { error: permissionError } = await supabase
        .from('user_permissions')
        .upsert({
          user_id: request.user_id,
          granted_by: user.id,
          allowed_folders: folders,
          is_blocked: false
        });

      if (permissionError) {
        throw permissionError;
      }

      for (const folder of folders) {
        const { error: folderError } = await supabase
          .from('folder_permissions')
          .upsert({
            user_id: request.user_id,
            folder_name: folder,
            can_view: true,
            can_create: true,
            can_edit: true,
            can_delete: true,
            granted_by: user.id
          });

        if (folderError) {
          console.error(`Error creating folder permission for ${folder}:`, folderError);
        }
      }

      await fetchAccessRequests();
      await fetchUserPermissions();
      await fetchUserAccess();
    } catch (error) {
      console.error('Error approving access request:', error);
      throw error;
    }
  };

  const rejectAccessRequest = async (requestId: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('user_access_requests')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id
        })
        .eq('id', requestId);

      if (error) {
        throw error;
      }

      await fetchAccessRequests();
    } catch (error) {
      console.error('Error rejecting access request:', error);
      throw error;
    }
  };

  const updateUserPermissions = async (userId: string, folders: string[], notes?: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('user_permissions')
        .upsert({
          user_id: userId,
          granted_by: user.id,
          allowed_folders: folders,
          is_blocked: false,
          notes
        });

      if (error) {
        throw error;
      }

      await fetchUserPermissions();
    } catch (error) {
      console.error('Error updating user permissions:', error);
      throw error;
    }
  };

  const blockUser = async (userId: string, reason?: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      // Add to blocked users
      const { error: blockError } = await supabase
        .from('blocked_users')
        .insert([{
          user_id: userId,
          blocked_by: user.id,
          reason
        }]);

      if (blockError) {
        throw blockError;
      }

      // Update permissions to blocked
      const { error: permissionError } = await supabase
        .from('user_permissions')
        .upsert({
          user_id: userId,
          granted_by: user.id,
          allowed_folders: [],
          is_blocked: true,
          notes: reason
        });

      if (permissionError) {
        throw permissionError;
      }

      await fetchBlockedUsers();
      await fetchUserPermissions();
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  };

  const unblockUser = async (userId: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      // Remove from blocked users
      const { error: unblockError } = await supabase
        .from('blocked_users')
        .delete()
        .eq('user_id', userId);

      if (unblockError) {
        throw unblockError;
      }

      // Update permissions to unblocked
      const { error: permissionError } = await supabase
        .from('user_permissions')
        .update({
          is_blocked: false
        })
        .eq('user_id', userId);

      if (permissionError) {
        throw permissionError;
      }

      await fetchBlockedUsers();
      await fetchUserPermissions();
    } catch (error) {
      console.error('Error unblocking user:', error);
      throw error;
    }
  };

  const removeUserAccess = async (userId: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error: permError } = await supabase
        .from('user_permissions')
        .delete()
        .eq('user_id', userId);

      if (permError) {
        throw permError;
      }

      const { error: folderError } = await supabase
        .from('folder_permissions')
        .delete()
        .eq('user_id', userId);

      if (folderError) {
        throw folderError;
      }

      const { error: subfolderError } = await supabase
        .from('subfolder_permissions')
        .delete()
        .eq('user_id', userId);

      if (subfolderError) {
        throw subfolderError;
      }

      await fetchUserPermissions();
      await fetchUserAccess();
    } catch (error) {
      console.error('Error removing user access:', error);
      throw error;
    }
  };

  const hasAccess = (folder: string): boolean => {
    if (isBlocked) return false;
    if (folderPermissions.length === 0) return true; // No restrictions = full access
    const permission = folderPermissions.find(p => p.folder_name === folder);
    return permission?.can_view || false;
  };

  const canCreate = (folder: string): boolean => {
    if (isBlocked) return false;
    if (folderPermissions.length === 0) return true;
    const permission = folderPermissions.find(p => p.folder_name === folder);
    return permission?.can_create || false;
  };

  const canEdit = (folder: string): boolean => {
    if (isBlocked) return false;
    if (folderPermissions.length === 0) return true;
    const permission = folderPermissions.find(p => p.folder_name === folder);
    return permission?.can_edit || false;
  };

  const canDelete = (folder: string): boolean => {
    if (isBlocked) return false;
    if (folderPermissions.length === 0) return true;
    const permission = folderPermissions.find(p => p.folder_name === folder);
    return permission?.can_delete || false;
  };

  const setFolderPermission = async (
    userId: string,
    folderName: string,
    permissions: { can_view: boolean; can_create: boolean; can_edit: boolean; can_delete: boolean },
    notes?: string
  ) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('folder_permissions')
        .upsert({
          user_id: userId,
          folder_name: folderName,
          can_view: permissions.can_view,
          can_create: permissions.can_create,
          can_edit: permissions.can_edit,
          can_delete: permissions.can_delete,
          granted_by: user.id,
          notes
        });

      if (error) {
        throw error;
      }

      const { data: allUserFolders } = await supabase
        .from('folder_permissions')
        .select('folder_name')
        .eq('user_id', userId);

      const folderNames = (allUserFolders || []).map(f => f.folder_name);

      if (folderNames.length > 0) {
        await supabase
          .from('user_permissions')
          .upsert({
            user_id: userId,
            granted_by: user.id,
            allowed_folders: folderNames,
            is_blocked: false,
            notes
          });
      }

      await fetchUserAccess();
      await fetchUserPermissions();
    } catch (error) {
      console.error('Error setting folder permission:', error);
      throw error;
    }
  };

  const getUserFolderPermissions = async (userId: string): Promise<FolderPermission[]> => {
    if (!isSupabaseConfigured()) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('folder_permissions')
        .select('*')
        .eq('user_id', userId)
        .order('folder_name');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user folder permissions:', error);
      return [];
    }
  };

  const removeFolderPermission = async (userId: string, folderName: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('folder_permissions')
        .delete()
        .eq('user_id', userId)
        .eq('folder_name', folderName);

      if (error) {
        throw error;
      }

      const { data: remainingFolders } = await supabase
        .from('folder_permissions')
        .select('folder_name')
        .eq('user_id', userId);

      const folderNames = (remainingFolders || []).map(f => f.folder_name);

      if (folderNames.length > 0) {
        await supabase
          .from('user_permissions')
          .update({
            allowed_folders: folderNames
          })
          .eq('user_id', userId);
      } else {
        await supabase
          .from('user_permissions')
          .delete()
          .eq('user_id', userId);
      }

      await fetchUserAccess();
      await fetchUserPermissions();
    } catch (error) {
      console.error('Error removing folder permission:', error);
      throw error;
    }
  };

  const removeSubfolderPermission = async (userId: string, subfolderId: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('subfolder_permissions')
        .delete()
        .eq('user_id', userId)
        .eq('subfolder_id', subfolderId);

      if (error) {
        throw error;
      }

      await fetchSubfolderPermissions();
    } catch (error) {
      console.error('Error removing subfolder permission:', error);
      throw error;
    }
  };

  const fetchSubfolderDefinitions = async () => {
    if (!isSupabaseConfigured()) {
      setSubfolderDefinitions([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('subfolder_definitions')
        .select('*')
        .order('parent_folder, subfolder_name');

      if (error) {
        console.error('Error fetching subfolder definitions:', error);
        return;
      }

      setSubfolderDefinitions(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchSubfolderPermissions = async () => {
    if (!user || !isSupabaseConfigured()) {
      setSubfolderPermissions([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('subfolder_permissions')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching subfolder permissions:', error);
        return;
      }

      setSubfolderPermissions(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getSubfoldersByParent = (parentFolder: string): SubfolderDefinition[] => {
    return subfolderDefinitions.filter(def => def.parent_folder === parentFolder);
  };

  const getUserSubfolderPermissions = async (userId: string, parentFolder?: string): Promise<SubfolderPermission[]> => {
    if (!isSupabaseConfigured()) {
      return [];
    }

    try {
      let query = supabase
        .from('subfolder_permissions')
        .select('*')
        .eq('user_id', userId);

      if (parentFolder) {
        const subfolderIds = subfolderDefinitions
          .filter(def => def.parent_folder === parentFolder)
          .map(def => def.subfolder_id);

        query = query.in('subfolder_id', subfolderIds);
      }

      const { data, error } = await query.order('subfolder_id');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user subfolder permissions:', error);
      return [];
    }
  };

  const setSubfolderPermission = async (
    userId: string,
    subfolderId: string,
    permissions: {
      can_view: boolean;
      can_create: boolean;
      can_upload: boolean;
      can_edit: boolean;
      can_delete: boolean;
    }
  ) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('subfolder_permissions')
        .upsert({
          user_id: userId,
          subfolder_id: subfolderId,
          can_view: permissions.can_view,
          can_create: permissions.can_create,
          can_upload: permissions.can_upload,
          can_edit: permissions.can_edit,
          can_delete: permissions.can_delete
        });

      if (error) {
        throw error;
      }

      await fetchSubfolderPermissions();
    } catch (error) {
      console.error('Error setting subfolder permission:', error);
      throw error;
    }
  };

  const hasSubfolderAccess = (subfolderId: string, action: 'view' | 'create' | 'upload' | 'edit' | 'delete' = 'view'): boolean => {
    if (isBlocked) return false;
    if (subfolderPermissions.length === 0) return true;

    const permission = subfolderPermissions.find(p => p.subfolder_id === subfolderId);
    if (!permission) return false;

    switch (action) {
      case 'view': return permission.can_view;
      case 'create': return permission.can_create;
      case 'upload': return permission.can_upload;
      case 'edit': return permission.can_edit;
      case 'delete': return permission.can_delete;
      default: return false;
    }
  };

  const updateUserName = async (userId: string, name: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      console.log('Updating user name:', { userId, name, currentUser: user.id });

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-user-name`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, name }),
      });

      const result = await response.json();
      console.log('Update result:', result);

      if (!response.ok || result.error) {
        throw new Error(result.error || 'Failed to update user name');
      }

      await fetchUserPermissions();
    } catch (error) {
      console.error('Error updating user name:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchSubfolderDefinitions();
  }, []);

  useEffect(() => {
    if (user) {
      fetchSubfolderPermissions();
    }
  }, [user?.id]);

  return {
    accessRequests,
    userPermissions,
    blockedUsers,
    userAccess,
    folderPermissions,
    subfolderDefinitions,
    subfolderPermissions,
    isBlocked,
    loading,
    requestAccess,
    approveAccessRequest,
    rejectAccessRequest,
    updateUserPermissions,
    blockUser,
    unblockUser,
    removeUserAccess,
    hasAccess,
    canCreate,
    canEdit,
    canDelete,
    setFolderPermission,
    getUserFolderPermissions,
    removeFolderPermission,
    getSubfoldersByParent,
    getUserSubfolderPermissions,
    setSubfolderPermission,
    removeSubfolderPermission,
    hasSubfolderAccess,
    updateUserName,
    refetch: () => {
      fetchAccessRequests();
      fetchUserPermissions();
      fetchBlockedUsers();
      fetchUserAccess();
      fetchSubfolderDefinitions();
      fetchSubfolderPermissions();
    }
  };
}