import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Company, User } from '../types';
import { useAuth } from './useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export function useCompany() {
  const { user } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async () => {
    if (!user || !isSupabaseConfigured()) {
      setUserProfile(null);
      setCompany(null);
      setLoading(false);
      return;
    }

    try {
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id);

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        setUserProfile(null);
        setCompany(null);
        setLoading(false);
        return;
      }

      // Handle case where user profile doesn't exist yet
      const userProfile = profile && profile.length > 0 ? profile[0] : null;
      setUserProfile(userProfile);

      // Get company if user has one
      if (userProfile?.company_id) {
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('*')
          .eq('id', userProfile.company_id)
          .single();

        if (companyError) {
          console.error('Error fetching company:', companyError);
          setCompany(null);
        } else {
          setCompany(companyData);
        }
      } else {
        setCompany(null);
      }
    } catch (error) {
      console.error('Error:', error);
      setUserProfile(null);
      setCompany(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [user?.id]);

  const generateCompanyCode = async (): Promise<string> => {
    const code = Math.floor(10000000 + Math.random() * 90000000).toString();

    const { data } = await supabase
      .from('companies')
      .select('id')
      .eq('company_code', code)
      .maybeSingle();

    if (data) {
      return generateCompanyCode();
    }

    return code;
  };

  const createCompany = async (name: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const companyCode = await generateCompanyCode();

      const { data: newCompany, error: companyError } = await supabase
        .from('companies')
        .insert([{
          name: name.trim(),
          owner_id: user.id,
          company_code: companyCode
        }])
        .select()
        .single();

      if (companyError) {
        throw companyError;
      }

      const { error: profileError } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email!,
          company_id: newCompany.id,
          role: 'owner'
        });

      if (profileError) {
        throw profileError;
      }

      await fetchUserProfile();
      return newCompany;
    } catch (error) {
      console.error('Error creating company:', error);
      throw error;
    }
  };

  const joinCompany = async (companyCodeOrId: string) => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      let companyId = companyCodeOrId;

      if (/^\d{8}$/.test(companyCodeOrId)) {
        const { data: company, error: companyError } = await supabase
          .from('companies')
          .select('id')
          .eq('company_code', companyCodeOrId)
          .maybeSingle();

        if (companyError || !company) {
          throw new Error('Bedrift ikke funnet');
        }

        companyId = company.id;
      }

      const { error } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email!,
          company_id: companyId,
          role: 'member'
        });

      if (error) {
        throw error;
      }

      await fetchUserProfile();
    } catch (error) {
      console.error('Error joining company:', error);
      throw error;
    }
  };

  const leaveCompany = async () => {
    if (!user || !isSupabaseConfigured()) {
      throw new Error('User not authenticated or Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({
          company_id: null,
          role: 'member'
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      await fetchUserProfile();
    } catch (error) {
      console.error('Error leaving company:', error);
      throw error;
    }
  };

  return {
    company,
    userProfile,
    loading,
    createCompany,
    joinCompany,
    leaveCompany,
    refetch: fetchUserProfile
  };
}