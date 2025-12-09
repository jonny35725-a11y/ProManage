import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';
import { isSupabaseConfigured } from '../lib/supabase';

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  emergency_phone?: string;
  positions?: string[];
  start_date?: string;
  birth_date?: string;
  employee_number?: string;
  company_id?: string;
  created_at: string;
}

export function useEmployees() {
  const { user } = useAuth();
  const { company } = useCompany();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    if (!user || !isSupabaseConfigured()) {
      setEmployees([]);
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('employees')
        .select('*')
        .order('name', { ascending: true });

      if (company?.id) {
        query = query.eq('company_id', company.id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching employees:', error);
        setEmployees([]);
      } else {
        setEmployees(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [user?.id, company?.id]);

  const refetch = () => {
    fetchEmployees();
  };

  return {
    employees,
    loading,
    refetch
  };
}
