/*
  # Fix projects RLS policy

  1. Changes
    - Simplify projects policy to avoid recursive lookups
    - Use direct auth.uid() checks instead of subqueries
*/

-- Drop existing policy
DROP POLICY IF EXISTS "projects_full_access" ON projects;

-- Create separate policies for clarity and performance
CREATE POLICY "Users can manage own projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create policy for company access (simplified)
CREATE POLICY "Company members can access projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- Create policy for shared projects
CREATE POLICY "Shared users can access projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT project_id 
      FROM project_shares 
      WHERE shared_with_email = (
        SELECT email 
        FROM auth.users 
        WHERE id = auth.uid()
      )
    )
  );