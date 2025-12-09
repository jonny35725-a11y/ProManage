/*
  # Add project sharing functionality

  1. New Tables
    - `project_shares`
      - `id` (uuid, primary key)
      - `project_id` (uuid, references projects)
      - `shared_with_email` (text, email of user to share with)
      - `shared_by_user_id` (uuid, references auth.users)
      - `permissions` (text, 'read' or 'write')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `project_shares` table
    - Add policies for project owners and shared users
    - Update project policies to include shared access
    - Update document policies to include shared access

  3. Changes
    - Project owners can share projects with other users
    - Shared users can view and upload documents based on permissions
*/

-- Create project_shares table
CREATE TABLE IF NOT EXISTS project_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  shared_with_email text NOT NULL,
  shared_by_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  permissions text NOT NULL DEFAULT 'read' CHECK (permissions IN ('read', 'write')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE project_shares ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX IF NOT EXISTS project_shares_project_id_idx ON project_shares(project_id);
CREATE INDEX IF NOT EXISTS project_shares_email_idx ON project_shares(shared_with_email);

-- Policies for project_shares
CREATE POLICY "Project owners can manage shares"
  ON project_shares
  FOR ALL
  TO authenticated
  USING (shared_by_user_id = auth.uid())
  WITH CHECK (shared_by_user_id = auth.uid());

CREATE POLICY "Users can see shares for their email"
  ON project_shares
  FOR SELECT
  TO authenticated
  USING (shared_with_email = auth.email());

-- Update projects policies to include shared access
DROP POLICY IF EXISTS "Users can manage own projects" ON projects;

CREATE POLICY "Users can manage own projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view shared projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM project_shares 
      WHERE project_shares.project_id = projects.id 
      AND project_shares.shared_with_email = auth.email()
    )
  );

-- Update documents policies to include shared access
DROP POLICY IF EXISTS "Users can manage own documents" ON documents;

CREATE POLICY "Users can manage own documents"
  ON documents
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view documents in shared projects"
  ON documents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM project_shares 
      WHERE project_shares.project_id = documents.project_id 
      AND project_shares.shared_with_email = auth.email()
    )
  );

CREATE POLICY "Users can upload documents to shared projects with write access"
  ON documents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM project_shares 
      WHERE project_shares.project_id = documents.project_id 
      AND project_shares.shared_with_email = auth.email()
      AND project_shares.permissions = 'write'
    )
  );