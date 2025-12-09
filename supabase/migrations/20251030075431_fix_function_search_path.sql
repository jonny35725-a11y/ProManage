/*
  # Fix function search_path security issues

  1. Security Enhancement
    - Set immutable search_path for all functions
    - Prevents search_path manipulation attacks
    - Ensures functions execute with predictable schema resolution

  2. Functions Updated
    - get_user_email
    - is_master_user
    - get_user_company_id
*/

-- Recreate get_user_email with secure search_path
CREATE OR REPLACE FUNCTION public.get_user_email(user_uuid uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
BEGIN
  RETURN (SELECT email FROM auth.users WHERE id = user_uuid);
END;
$$;

-- Recreate is_master_user with secure search_path
CREATE OR REPLACE FUNCTION public.is_master_user(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
BEGIN
  RETURN (SELECT is_master FROM public.users WHERE id = user_uuid);
END;
$$;

-- Recreate get_user_company_id with secure search_path
CREATE OR REPLACE FUNCTION public.get_user_company_id(user_uuid uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
BEGIN
  RETURN (SELECT company_id FROM public.users WHERE id = user_uuid);
END;
$$;