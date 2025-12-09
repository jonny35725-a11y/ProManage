/*
  # Fix projects policies with security definer functions

  1. Changes
    - Create helper functions that run with security definer to avoid RLS issues
    - Update projects policies to use these functions
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Company members can access projects" ON projects;
DROP POLICY IF EXISTS "Shared users can access projects" ON projects;
DROP POLICY IF EXISTS "Users can manage own projects" ON projects;

-- Create helper function to get user's company_id (runs as definer, bypasses RLS)
CREATE OR REPLACE FUNCTION get_user_company_id(user_uuid UUID)
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT company_id FROM users WHERE id = user_uuid;
$$;

-- Create helper function to get user's email (runs as definer, bypasses RLS)
CREATE OR REPLACE FUNCTION get_user_email(user_uuid UUID)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT email FROM auth.users WHERE id = user_uuid;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_user_company_id(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_email(UUID) TO authenticated;

-- Recreate policies using the helper functions
CREATE POLICY "Users can manage own projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Company members can access projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (company_id = get_user_company_id(auth.uid()))
  WITH CHECK (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "Shared users can access projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT project_id 
      FROM project_shares 
      WHERE shared_with_email = get_user_email(auth.uid())
    )
  );