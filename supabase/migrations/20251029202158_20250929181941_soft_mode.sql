/*
  # Fix infinite recursion in database policies

  1. Security Changes
    - Remove problematic policies that cause infinite recursion
    - Simplify RLS policies for users and projects tables
    - Ensure policies don't reference themselves recursively

  2. Updated Policies
    - Users can manage their own profile
    - Projects belong to authenticated users
    - Remove complex company-based policies
*/

-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Company members can view company projects" ON projects;
DROP POLICY IF EXISTS "Company members can create company projects" ON projects;
DROP POLICY IF EXISTS "Company members can update company projects" ON projects;
DROP POLICY IF EXISTS "Company members can delete company projects" ON projects;
DROP POLICY IF EXISTS "Company members can view their company" ON companies;
DROP POLICY IF EXISTS "Company owners can manage their company" ON companies;
DROP POLICY IF EXISTS "Company owners can manage company members" ON users;
DROP POLICY IF EXISTS "Company owners can view company members" ON users;

-- Simplify users policies
DROP POLICY IF EXISTS "Users can insert their own profile" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can view their own profile" ON users;

CREATE POLICY "Users can manage own profile"
  ON users
  FOR ALL
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Simplify projects policies
DROP POLICY IF EXISTS "Users can create own projects" ON projects;
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

CREATE POLICY "Users can manage own projects"
  ON projects
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Simplify documents policies
DROP POLICY IF EXISTS "Users can create own documents" ON documents;
DROP POLICY IF EXISTS "Users can view own documents" ON documents;
DROP POLICY IF EXISTS "Users can update own documents" ON documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON documents;

CREATE POLICY "Users can manage own documents"
  ON documents
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());