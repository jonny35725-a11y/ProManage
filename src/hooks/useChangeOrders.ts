import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';

export interface ChangeOrder {
  id: string;
  project_id: string;
  order_number: string;
  date: string;
  description: string;
  reason: string;
  original_work: string;
  new_work: string;
  original_price: number;
  new_price: number;
  price_change: number;
  time_impact: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  sent_at?: string;
  approved_at?: string;
  company_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export function useChangeOrders(projectId: string) {
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { company } = useCompany();

  useEffect(() => {
    if (user && company && projectId) {
      fetchChangeOrders();
    }
  }, [user, company, projectId]);

  const fetchChangeOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('change_orders')
        .select('*')
        .eq('project_id', projectId)
        .eq('company_id', company!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setChangeOrders(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch change orders');
    } finally {
      setLoading(false);
    }
  };

  const createChangeOrder = async (orderData: Omit<ChangeOrder, 'id' | 'company_id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('change_orders')
        .insert({
          ...orderData,
          company_id: company!.id,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;
      setChangeOrders([data, ...changeOrders]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create change order');
      throw err;
    }
  };

  const updateChangeOrder = async (id: string, orderData: Partial<ChangeOrder>) => {
    try {
      const { data, error } = await supabase
        .from('change_orders')
        .update({ ...orderData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setChangeOrders(changeOrders.map(co => co.id === id ? data : co));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update change order');
      throw err;
    }
  };

  const deleteChangeOrder = async (id: string) => {
    try {
      const { error } = await supabase
        .from('change_orders')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setChangeOrders(changeOrders.filter(co => co.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete change order');
      throw err;
    }
  };

  return {
    changeOrders,
    loading,
    error,
    createChangeOrder,
    updateChangeOrder,
    deleteChangeOrder,
    refetch: fetchChangeOrders
  };
}
