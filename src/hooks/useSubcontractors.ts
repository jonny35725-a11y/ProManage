import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';

export interface Subcontractor {
  id: string;
  company_id: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  specialty: string;
  description: string;
  website?: string;
  org_number?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  project_id?: string;
  subcontractor_id: string;
  title: string;
  description: string;
  amount: number;
  valid_until: string;
  work_scope: string;
  delivery_time: string;
  terms: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  received_at: string;
  notes?: string;
  company_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export function useSubcontractors() {
  const [subcontractors, setSubcontractors] = useState<Subcontractor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { company } = useCompany();

  useEffect(() => {
    if (user && company) {
      fetchSubcontractors();
    }
  }, [user, company]);

  const fetchSubcontractors = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('subcontractors')
        .select('*')
        .eq('company_id', company!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubcontractors(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch subcontractors');
    } finally {
      setLoading(false);
    }
  };

  const createSubcontractor = async (subData: Omit<Subcontractor, 'id' | 'company_id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('subcontractors')
        .insert({
          ...subData,
          company_id: company!.id,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;
      setSubcontractors([data, ...subcontractors]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create subcontractor');
      throw err;
    }
  };

  const updateSubcontractor = async (id: string, subData: Partial<Subcontractor>) => {
    try {
      const { data, error } = await supabase
        .from('subcontractors')
        .update({ ...subData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setSubcontractors(subcontractors.map(s => s.id === id ? data : s));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update subcontractor');
      throw err;
    }
  };

  const deleteSubcontractor = async (id: string) => {
    try {
      const { error } = await supabase
        .from('subcontractors')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSubcontractors(subcontractors.filter(s => s.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete subcontractor');
      throw err;
    }
  };

  return {
    subcontractors,
    loading,
    error,
    createSubcontractor,
    updateSubcontractor,
    deleteSubcontractor,
    refetch: fetchSubcontractors
  };
}

export function useQuotes(projectId?: string) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { company } = useCompany();

  useEffect(() => {
    if (user && company) {
      fetchQuotes();
    }
  }, [user, company, projectId]);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('quotes')
        .select('*')
        .eq('company_id', company!.id);

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setQuotes(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quotes');
    } finally {
      setLoading(false);
    }
  };

  const createQuote = async (quoteData: Omit<Quote, 'id' | 'company_id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .insert({
          ...quoteData,
          company_id: company!.id,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;
      setQuotes([data, ...quotes]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create quote');
      throw err;
    }
  };

  const updateQuote = async (id: string, quoteData: Partial<Quote>) => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .update({ ...quoteData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setQuotes(quotes.map(q => q.id === id ? data : q));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update quote');
      throw err;
    }
  };

  const deleteQuote = async (id: string) => {
    try {
      const { error } = await supabase
        .from('quotes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setQuotes(quotes.filter(q => q.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete quote');
      throw err;
    }
  };

  return {
    quotes,
    loading,
    error,
    createQuote,
    updateQuote,
    deleteQuote,
    refetch: fetchQuotes
  };
}
