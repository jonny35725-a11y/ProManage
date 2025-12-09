/*
  # Remove all recursive RLS policies

  This migration removes all RLS policies that cause infinite recursion
  and creates simple, non-recursive policies.

  1. Drop all existing policies
  2. Create minimal, safe policies
  3. Ensure no circular references
*/

-- Drop all existing policies that cause recursion
DROP POLICY IF EXISTS "Users can manage own profile" ON users;
DROP POLICY IF EXISTS "Company members can view each other" ON users;
DROP POLICY IF EXISTS "Company owners can manage company" ON companies;
DROP POLICY IF EXISTS "Company members can view company" ON companies;
DROP POLICY IF EXISTS "Users can manage own projects" ON projects;
DROP POLICY IF EXISTS "Company members can view company projects" ON projects;
DROP POLICY IF EXISTS "Users can view shared projects" ON projects;
DROP POLICY IF EXISTS "Project owners can manage shares" ON project_shares;
DROP POLICY IF EXISTS "Users can see shares for their email" ON project_shares;
DROP POLICY IF EXISTS "Users can manage own documents" ON documents;
DROP POLICY IF EXISTS "Users can view documents in shared projects" ON documents;
DROP POLICY IF EXISTS "Users can upload documents to shared projects with write access" ON documents;

-- Create simple, non-recursive policies for users table
CREATE POLICY "users_own_profile" ON users
  FOR ALL
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Create simple policies for companies table
CREATE POLICY "companies_owner_access" ON companies
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Create simple policies for projects table
CREATE POLICY "projects_owner_access" ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create simple policies for project_shares table
CREATE POLICY "project_shares_owner_access" ON project_shares
  FOR ALL
  TO authenticated
  USING (shared_by_user_id = auth.uid())
  WITH CHECK (shared_by_user_id = auth.uid());

-- Create simple policies for documents table
CREATE POLICY "documents_owner_access" ON documents
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());