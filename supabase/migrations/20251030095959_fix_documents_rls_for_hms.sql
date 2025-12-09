/*
  # Fix Documents Table RLS for HMS Documents

  1. Changes
    - Drop existing documents_full_access policy
    - Create new policy that allows HMS documents (project_id = NULL)
    
  2. Security
    - Users can access their own project documents
    - Users can access shared project documents
    - Users can access HMS documents if they have folder_permissions
*/

-- Drop existing policy
DROP POLICY IF EXISTS "documents_full_access" ON documents;

-- Create new policy that includes HMS documents
CREATE POLICY "documents_full_access"
  ON documents
  FOR ALL
  TO authenticated
  USING (
    user_id = auth.uid()
    OR project_id IN (
      SELECT projects.id
      FROM projects
      WHERE projects.user_id = auth.uid()
    )
    OR project_id IN (
      SELECT ps.project_id
      FROM project_shares ps
      JOIN auth.users au ON au.email = ps.shared_with_email
      WHERE au.id = auth.uid()
    )
    OR (
      project_id IS NULL
      AND folder_name LIKE 'hms-%'
      AND EXISTS (
        SELECT 1 FROM folder_permissions
        WHERE user_id = auth.uid()
        AND folder_name = 'hms'
        AND can_view = true
      )
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR project_id IN (
      SELECT projects.id
      FROM projects
      WHERE projects.user_id = auth.uid()
    )
    OR project_id IN (
      SELECT ps.project_id
      FROM project_shares ps
      JOIN auth.users au ON au.email = ps.shared_with_email
      WHERE au.id = auth.uid()
      AND ps.permissions = 'write'
    )
    OR (
      project_id IS NULL
      AND folder_name LIKE 'hms-%'
      AND EXISTS (
        SELECT 1 FROM folder_permissions
        WHERE user_id = auth.uid()
        AND folder_name = 'hms'
        AND can_create = true
      )
    )
  );
