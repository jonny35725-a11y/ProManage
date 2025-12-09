import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';

export interface ProjectDescription {
  id: string;
  project_id: string;
  title: string;
  description: string;
  scope: string;
  deliverables: string[];
  timeline: string;
  requirements: string[];
  materials: string[];
  work_process: string;
  quality_standards: string;
  safety_requirements: string;
  notes: string;
  company_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export function useProjectDescriptions(projectId: string) {
  const [descriptions, setDescriptions] = useState<ProjectDescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { company } = useCompany();

  useEffect(() => {
    if (user && company && projectId) {
      fetchDescriptions();
    }
  }, [user, company, projectId]);

  const fetchDescriptions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('project_descriptions')
        .select('*')
        .eq('project_id', projectId)
        .eq('company_id', company!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDescriptions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch project descriptions');
    } finally {
      setLoading(false);
    }
  };

  const createDescription = async (descData: Omit<ProjectDescription, 'id' | 'company_id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('project_descriptions')
        .insert({
          ...descData,
          company_id: company!.id,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;
      setDescriptions([data, ...descriptions]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project description');
      throw err;
    }
  };

  const updateDescription = async (id: string, descData: Partial<ProjectDescription>) => {
    try {
      const { data, error } = await supabase
        .from('project_descriptions')
        .update({ ...descData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setDescriptions(descriptions.map(d => d.id === id ? data : d));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update project description');
      throw err;
    }
  };

  const deleteDescription = async (id: string) => {
    try {
      const { error } = await supabase
        .from('project_descriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setDescriptions(descriptions.filter(d => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project description');
      throw err;
    }
  };

  return {
    descriptions,
    loading,
    error,
    createDescription,
    updateDescription,
    deleteDescription,
    refetch: fetchDescriptions
  };
}
