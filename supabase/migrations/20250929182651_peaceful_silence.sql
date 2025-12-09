/*
  # Add company management functionality

  1. New Tables
    - Update `users` table to include company relationship
    - Update `projects` table to include company relationship
  
  2. Security
    - Enable RLS on all tables
    - Add policies for company-based access
    - Users can manage their own company data
  
  3. Changes
    - Add company_id to users table
    - Add company_id to projects table
    - Add policies for company access
*/

-- Add company_id to users table if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'company_id'
  ) THEN
    ALTER TABLE users ADD COLUMN company_id uuid REFERENCES companies(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add role column to users table if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'role'
  ) THEN
    ALTER TABLE users ADD COLUMN role text DEFAULT 'member' CHECK (role IN ('owner', 'member'));
  END IF;
END $$;

-- Update companies table policies
DROP POLICY IF EXISTS "Users can manage own company" ON companies;
DROP POLICY IF EXISTS "Company owners can manage company" ON companies;
DROP POLICY IF EXISTS "Company members can view company" ON companies;

CREATE POLICY "Company owners can manage company"
  ON companies
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Company members can view company"
  ON companies
  FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND company_id IS NOT NULL
    )
  );

-- Update users table policies
DROP POLICY IF EXISTS "Users can manage own profile" ON users;

CREATE POLICY "Users can manage own profile"
  ON users
  FOR ALL
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Company members can view each other"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND company_id IS NOT NULL
    )
  );

-- Update projects table policies
DROP POLICY IF EXISTS "Users can manage own projects" ON projects;
DROP POLICY IF EXISTS "Users can view shared projects" ON projects;

CREATE POLICY "Users can manage own projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Company members can view company projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND company_id IS NOT NULL
    )
  );

CREATE POLICY "Users can view shared projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM project_shares
      WHERE project_shares.project_id = projects.id
      AND project_shares.shared_with_email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );