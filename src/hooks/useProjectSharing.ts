import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ProjectShare } from '../types';
import { useAuth } from './useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export function useProjectSharing(projectId?: string) {
  const { user } = useAuth();
  const [shares, setShares] = useState<ProjectShare[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShares = async () => {
    if (!user || !projectId) {
      setShares([]);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      console.log('Supabase not configured, using mock data');
      setShares([]);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('project_shares')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching project shares:', error);
        return;
      }

      setShares(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShares();
  }, [projectId, user?.id]);

  const shareProject = async (email: string, permissions: 'read' | 'write' = 'read') => {
    if (!user || !projectId) {
      throw new Error('User not authenticated or project not selected');
    }

    if (!isSupabaseConfigured()) {
      console.log('Supabase not configured, simulating share');
      // For demo purposes, just show success
      return { id: 'demo-' + Date.now(), shared_with_email: email, permissions };
    }

    // Check if already shared with this email
    const existingShare = shares.find(share => share.shared_with_email === email);
    if (existingShare) {
      throw new Error('Prosjektet er allerede delt med denne e-postadressen');
    }

    const { data, error } = await supabase
      .from('project_shares')
      .insert([{
        project_id: projectId,
        shared_with_email: email,
        shared_by_user_id: user.id,
        permissions
      }])
      .select()
      .single();

    if (error) {
      console.error('Error sharing project:', error);
      throw error;
    }

    await fetchShares();
    return data;
  };

  const removeShare = async (shareId: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase
      .from('project_shares')
      .delete()
      .eq('id', shareId);

    if (error) {
      console.error('Error removing share:', error);
      throw error;
    }

    await fetchShares();
  };

  const updatePermissions = async (shareId: string, permissions: 'read' | 'write') => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase
      .from('project_shares')
      .update({ permissions })
      .eq('id', shareId);

    if (error) {
      console.error('Error updating permissions:', error);
      throw error;
    }

    await fetchShares();
  };

  return {
    shares,
    loading,
    shareProject,
    removeShare,
    updatePermissions,
    refetch: fetchShares
  };
}