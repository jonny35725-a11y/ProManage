import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface MedarbeidersamtaleData {
  id: string;
  employee_id: string;
  date: string;
  period: string;
  goals: string;
  achievements: string;
  challenges: string;
  development: string;
  feedback: string;
  next_steps: string;
  company_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateMedarbeidersamtaleData {
  employee_id: string;
  date: string;
  period: string;
  goals: string;
  achievements: string;
  challenges?: string;
  development?: string;
  feedback?: string;
  next_steps?: string;
}

export function useMedarbeidersamtaler(employeeId?: string) {
  const [meetings, setMeetings] = useState<MedarbeidersamtaleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMeetings = async () => {
    if (!employeeId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('medarbeidersamtaler')
        .select('*')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false });

      if (fetchError) throw fetchError;

      setMeetings(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch meetings');
      console.error('Error fetching meetings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [employeeId]);

  const createMeeting = async (meetingData: CreateMedarbeidersamtaleData) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;

      const { data: userRecord } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', userId)
        .maybeSingle();

      const { data, error: createError } = await supabase
        .from('medarbeidersamtaler')
        .insert([{
          ...meetingData,
          company_id: userRecord?.company_id,
          created_by: userId
        }])
        .select()
        .single();

      if (createError) throw createError;

      setMeetings(prev => [data, ...prev]);
      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create meeting';
      setError(errorMessage);
      console.error('Error creating meeting:', err);
      return { success: false, error: errorMessage };
    }
  };

  const updateMeeting = async (id: string, updates: Partial<CreateMedarbeidersamtaleData>) => {
    try {
      const { data, error: updateError } = await supabase
        .from('medarbeidersamtaler')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;

      setMeetings(prev => prev.map(m => m.id === id ? data : m));
      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update meeting';
      setError(errorMessage);
      console.error('Error updating meeting:', err);
      return { success: false, error: errorMessage };
    }
  };

  const deleteMeeting = async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('medarbeidersamtaler')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setMeetings(prev => prev.filter(m => m.id !== id));
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete meeting';
      setError(errorMessage);
      console.error('Error deleting meeting:', err);
      return { success: false, error: errorMessage };
    }
  };

  return {
    meetings,
    loading,
    error,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    refreshMeetings: fetchMeetings
  };
}
