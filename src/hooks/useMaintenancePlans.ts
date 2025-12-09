import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';

export interface MaintenanceItem {
  id: string;
  element: string;
  task: string;
  frequency: string;
  interval: number;
  intervalType: 'måneder' | 'år';
  description?: string;
  responsible?: string;
  estimatedCost?: number;
  priority: 'lav' | 'middels' | 'høy';
}

export interface MaintenancePlan {
  id: string;
  project_id: string;
  title: string;
  description: string;
  valid_from: string;
  valid_to?: string;
  items: MaintenanceItem[];
  general_notes: string;
  contact_info: string;
  company_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export function useMaintenancePlans(projectId: string) {
  const [plans, setPlans] = useState<MaintenancePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { company } = useCompany();

  useEffect(() => {
    if (user && company && projectId) {
      fetchPlans();
    }
  }, [user, company, projectId]);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('maintenance_plans')
        .select('*')
        .eq('project_id', projectId)
        .eq('company_id', company!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPlans(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch maintenance plans');
    } finally {
      setLoading(false);
    }
  };

  const createPlan = async (planData: Omit<MaintenancePlan, 'id' | 'company_id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('maintenance_plans')
        .insert({
          ...planData,
          company_id: company!.id,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;
      setPlans([data, ...plans]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create maintenance plan');
      throw err;
    }
  };

  const updatePlan = async (id: string, planData: Partial<MaintenancePlan>) => {
    try {
      const { data, error } = await supabase
        .from('maintenance_plans')
        .update({ ...planData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setPlans(plans.map(p => p.id === id ? data : p));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update maintenance plan');
      throw err;
    }
  };

  const deletePlan = async (id: string) => {
    try {
      const { error } = await supabase
        .from('maintenance_plans')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setPlans(plans.filter(p => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete maintenance plan');
      throw err;
    }
  };

  return {
    plans,
    loading,
    error,
    createPlan,
    updatePlan,
    deletePlan,
    refetch: fetchPlans
  };
}
