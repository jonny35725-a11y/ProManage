import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Project } from '../types';
import { useAuth } from './useAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { syncManager } from '../lib/syncManager';
import { offlineStorage } from '../lib/offlineStorage';

export function useProjects(status?: string) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    if (!isSupabaseConfigured()) {
      setProjects([]);
      setLoading(false);
      return;
    }

    if (!user) {
      setProjects([]);
      setLoading(false);
      return;
    }

    try {
      let allProjects: Project[] = [];

      if (syncManager.isOnline()) {
        const { data: userProfile } = await supabase
          .from('users')
          .select('company_id')
          .eq('id', user.id)
          .maybeSingle();

        const [ownedProjects, companyProjects, sharedProjects] = await Promise.all([
          supabase
            .from('projects')
            .select('*')
            .eq('user_id', user.id)
            .then(result => result.data || []),

          userProfile?.company_id
            ? supabase
                .from('projects')
                .select('*')
                .eq('company_id', userProfile.company_id)
                .then(result => result.data || [])
            : Promise.resolve([]),

          supabase
            .from('projects')
            .select(`
              *,
              project_shares!inner(*)
            `)
            .eq('project_shares.shared_with_email', user.email)
            .then(result => result.data || [])
        ]);

        allProjects = [...ownedProjects, ...companyProjects, ...sharedProjects];

        if (allProjects.length > 0) {
          await offlineStorage.setAll('projects', allProjects);
        }
      } else {
        allProjects = await offlineStorage.getAll<Project>('projects');
        allProjects = allProjects.filter(p => p.user_id === user.id);
      }

      const uniqueProjects = allProjects.filter((project, index, self) =>
        index === self.findIndex(p => p.id === project.id)
      );

      if (status) {
        const filteredProjects = uniqueProjects.filter(p => p.status === status);
        setProjects(filteredProjects);
      } else {
        setProjects(uniqueProjects);
      }
    } catch (error) {
      console.error('Error:', error);
      const offlineProjects = await offlineStorage.getAll<Project>('projects');
      const userProjects = offlineProjects.filter(p => p.user_id === user.id);
      setProjects(status ? userProjects.filter(p => p.status === status) : userProjects);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [status, user?.id]);

  const createProject = async (projectData: any, description: string, status: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    let userProfile = null;
    if (syncManager.isOnline()) {
      const { data: userProfiles, error: userError } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', user.id);

      if (userError) {
        console.error('Error fetching user profile:', userError);
      } else {
        userProfile = userProfiles && userProfiles.length > 0 ? userProfiles[0] : null;
      }
    }

    const insertData: any = {
      id: crypto.randomUUID(),
      status,
      user_id: user.id,
      company_id: userProfile?.company_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (typeof projectData === 'string') {
      insertData.name = projectData;
      insertData.description = description;
    } else {
      insertData.name = projectData.name;
      insertData.description = projectData.description;
      insertData.customer_name = projectData.customer_name;
      insertData.customer_address = projectData.customer_address;
      insertData.customer_email = projectData.customer_email;
      insertData.customer_phone = projectData.customer_phone;
      insertData.start_date = projectData.start_date;
      insertData.end_date = projectData.end_date;
    }

    if (syncManager.isOnline()) {
      const { data, error } = await supabase
        .from('projects')
        .insert([insertData])
        .select()
        .single();

      if (error) {
        console.error('Error creating project:', error);
        throw error;
      }

      await fetchProjects();
      return data;
    } else {
      await syncManager.addOperation('insert', 'projects', insertData);
      await fetchProjects();
      return insertData;
    }
  };

  const updateProjectStatus = async (projectId: string, newStatus: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    const updateData = {
      id: projectId,
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    if (syncManager.isOnline()) {
      const { error } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', projectId);

      if (error) {
        console.error('Error updating project status:', error);
        throw error;
      }
    } else {
      await syncManager.addOperation('update', 'projects', updateData);
    }

    await fetchProjects();
  };

  const deleteProject = async (projectId: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    if (syncManager.isOnline()) {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) {
        console.error('Error deleting project:', error);
        throw error;
      }
    } else {
      await syncManager.addOperation('delete', 'projects', { id: projectId });
    }

    await fetchProjects();
  };

  return {
    projects,
    loading,
    createProject,
    updateProjectStatus,
    deleteProject,
    refetch: fetchProjects
  };
}