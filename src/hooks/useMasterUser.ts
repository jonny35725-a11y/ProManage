import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export interface UserInvitation {
  id: string;
  email: string;
  invited_by: string;
  company_id?: string;
  role: 'owner' | 'member';
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
}

export interface ManagedUser {
  id: string;
  email: string;
  company_id?: string;
  role: 'owner' | 'member';
  invited_by?: string;
  master_user_id?: string;
  created_at: string;
}

export function useMasterUser() {
  const { user } = useAuth();
  const [isMasterUser, setIsMasterUser] = useState(false);
  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>([]);
  const [invitations, setInvitations] = useState<UserInvitation[]>([]);
  const [loading, setLoading] = useState(true);

  const checkMasterUserStatus = async () => {
    if (!user || !isSupabaseConfigured()) {
      setIsMasterUser(false);
      setLoading(false);
      return;
    }

    try {
      // Check if user has master status
      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error checking master user status:', error);
        setIsMasterUser(false);
      } else {
        setIsMasterUser(!!userData?.is_master);
      }
    } catch (error) {
      console.error('Error:', error);
      setIsMasterUser(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchManagedUsers = async () => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      setManagedUsers([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching managed users:', error);
        return;
      }

      setManagedUsers(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchInvitations = async () => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      setInvitations([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_invitations')
        .select('*')
        .eq('invited_by', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching invitations:', error);
        return;
      }

      setInvitations(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    checkMasterUserStatus();
  }, [user?.id]);

  useEffect(() => {
    if (isMasterUser) {
      fetchManagedUsers();
      fetchInvitations();
    }
  }, [isMasterUser, user?.id]);

  const becomeMasterUser = async () => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ is_master: true })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      setIsMasterUser(true);
    } catch (error) {
      console.error('Error becoming master user:', error);
      throw error;
    }
  };

  const inviteUser = async (email: string, companyId?: string, role: 'owner' | 'member' = 'member') => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      throw new Error('Not authorized to invite users');
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No session found');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          companyId,
          role,
          sendInvite: true
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send invitation');
      }

      await fetchManagedUsers();
      return result.user;
    } catch (error) {
      console.error('Error inviting user:', error);
      throw error;
    }
  };

  const createUserDirectly = async (email: string, password: string, companyId?: string, role: 'owner' | 'member' = 'member') => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      throw new Error('Not authorized to create users');
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No session found');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          companyId,
          role
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create user');
      }

      await fetchManagedUsers();
      return result.user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      throw new Error('Not authorized to delete users');
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No session found');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`;

      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete user');
      }

      await fetchManagedUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  const cancelInvitation = async (invitationId: string) => {
    if (!user || !isMasterUser || !isSupabaseConfigured()) {
      throw new Error('Not authorized to cancel invitations');
    }

    try {
      const { error } = await supabase
        .from('user_invitations')
        .delete()
        .eq('id', invitationId);

      if (error) {
        throw error;
      }

      await fetchInvitations();
    } catch (error) {
      console.error('Error canceling invitation:', error);
      throw error;
    }
  };

  return {
    isMasterUser,
    managedUsers,
    invitations,
    loading,
    becomeMasterUser,
    inviteUser,
    createUserDirectly,
    deleteUser,
    cancelInvitation,
    refetch: () => {
      checkMasterUserStatus();
      if (isMasterUser) {
        fetchManagedUsers();
        fetchInvitations();
      }
    }
  };
}