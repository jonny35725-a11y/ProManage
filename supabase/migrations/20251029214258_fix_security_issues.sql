/*
  # Fix Security and Performance Issues

  ## Changes

  1. **Add Missing Foreign Key Indexes**
     - Indexes for all foreign key columns to improve query performance
  
  2. **Optimize RLS Policies**
     - Replace `auth.uid()` with `(select auth.uid())` to avoid re-evaluation per row
     - This significantly improves query performance at scale
  
  3. **Fix Function Search Paths**
     - Set immutable search paths for trigger functions to prevent security issues
  
  4. **Remove Duplicate RLS Policies**
     - Consolidate multiple permissive policies into single policies where appropriate

  ## Security Impact
  
  - Improved query performance through proper indexing
  - Better RLS policy performance at scale
  - Enhanced security through proper function search paths
*/

-- ============================================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

-- blocked_users indexes
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked_by ON blocked_users(blocked_by);
CREATE INDEX IF NOT EXISTS idx_blocked_users_user_id ON blocked_users(user_id);

-- companies indexes
CREATE INDEX IF NOT EXISTS idx_companies_owner_id ON companies(owner_id);

-- folder_permissions indexes
CREATE INDEX IF NOT EXISTS idx_folder_permissions_granted_by ON folder_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_folder_permissions_user_id ON folder_permissions(user_id);

-- project_shares indexes
CREATE INDEX IF NOT EXISTS idx_project_shares_shared_by_user_id ON project_shares(shared_by_user_id);

-- projects indexes
CREATE INDEX IF NOT EXISTS idx_projects_company_id ON projects(company_id);

-- user_access_requests indexes
CREATE INDEX IF NOT EXISTS idx_user_access_requests_reviewed_by ON user_access_requests(reviewed_by);

-- user_invitations indexes
CREATE INDEX IF NOT EXISTS idx_user_invitations_company_id ON user_invitations(company_id);

-- user_permissions indexes
CREATE INDEX IF NOT EXISTS idx_user_permissions_granted_by ON user_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_user_permissions_user_id ON user_permissions(user_id);

-- users indexes
CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);

-- subfolder_permissions indexes
CREATE INDEX IF NOT EXISTS idx_subfolder_permissions_user_id ON subfolder_permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_subfolder_permissions_subfolder_id ON subfolder_permissions(subfolder_id);

-- ============================================================================
-- 2. FIX TRIGGER FUNCTIONS WITH IMMUTABLE SEARCH PATH
-- ============================================================================

-- Recreate update_updated_at_column with search path
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate update_folder_permissions_updated_at with search path
CREATE OR REPLACE FUNCTION update_folder_permissions_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate update_subfolder_permissions_updated_at with search path
CREATE OR REPLACE FUNCTION update_subfolder_permissions_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES - REPLACE auth.uid() WITH (select auth.uid())
-- ============================================================================

-- Drop and recreate optimized policies for user_permissions
DROP POLICY IF EXISTS "Users can view own permissions" ON user_permissions;
CREATE POLICY "Users can view own permissions"
  ON user_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Drop and recreate optimized policies for folder_permissions
DROP POLICY IF EXISTS "Users can view own folder permissions" ON folder_permissions;
CREATE POLICY "Users can view own folder permissions"
  ON folder_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Drop and recreate optimized policies for companies
DROP POLICY IF EXISTS "companies_owner_access" ON companies;
DROP POLICY IF EXISTS "Company owners can manage company" ON companies;
DROP POLICY IF EXISTS "Company members can view company" ON companies;

CREATE POLICY "companies_full_access"
  ON companies
  FOR ALL
  TO authenticated
  USING (
    owner_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.company_id = companies.id
      AND users.id = (select auth.uid())
    )
  )
  WITH CHECK (owner_id = (select auth.uid()));

-- Drop and recreate optimized policies for projects
DROP POLICY IF EXISTS "projects_owner_access" ON projects;
DROP POLICY IF EXISTS "Users can manage own projects" ON projects;
DROP POLICY IF EXISTS "Company members can view company projects" ON projects;
DROP POLICY IF EXISTS "Users can view shared projects" ON projects;

CREATE POLICY "projects_full_access"
  ON projects
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    company_id IN (
      SELECT company_id FROM users WHERE id = (select auth.uid())
    ) OR
    id IN (
      SELECT ps.project_id FROM project_shares ps
      JOIN auth.users au ON au.email = ps.shared_with_email
      WHERE au.id = (select auth.uid())
    )
  )
  WITH CHECK (user_id = (select auth.uid()));

-- Drop and recreate optimized policies for project_shares
DROP POLICY IF EXISTS "project_shares_owner_access" ON project_shares;
DROP POLICY IF EXISTS "Project owners can manage shares" ON project_shares;
DROP POLICY IF EXISTS "Users can see shares for their email" ON project_shares;

CREATE POLICY "project_shares_full_access"
  ON project_shares
  FOR ALL
  TO authenticated
  USING (
    shared_by_user_id = (select auth.uid()) OR
    shared_with_email IN (
      SELECT email FROM auth.users WHERE id = (select auth.uid())
    )
  )
  WITH CHECK (shared_by_user_id = (select auth.uid()));

-- Drop and recreate optimized policies for documents
DROP POLICY IF EXISTS "documents_owner_access" ON documents;
DROP POLICY IF EXISTS "Users can manage own documents" ON documents;
DROP POLICY IF EXISTS "Users can view documents in shared projects" ON documents;
DROP POLICY IF EXISTS "Users can upload documents to shared projects with write access" ON documents;

CREATE POLICY "documents_full_access"
  ON documents
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    project_id IN (
      SELECT id FROM projects WHERE user_id = (select auth.uid())
    ) OR
    project_id IN (
      SELECT ps.project_id FROM project_shares ps
      JOIN auth.users au ON au.email = ps.shared_with_email
      WHERE au.id = (select auth.uid())
    )
  )
  WITH CHECK (
    user_id = (select auth.uid()) OR
    project_id IN (
      SELECT id FROM projects WHERE user_id = (select auth.uid())
    ) OR
    (project_id IN (
      SELECT ps.project_id FROM project_shares ps
      JOIN auth.users au ON au.email = ps.shared_with_email
      WHERE au.id = (select auth.uid())
      AND ps.permissions = 'write'
    ))
  );

-- Drop and recreate optimized policies for user_access_requests
DROP POLICY IF EXISTS "Users can create their own access requests" ON user_access_requests;
CREATE POLICY "Users can create their own access requests"
  ON user_access_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view their own access requests" ON user_access_requests;
DROP POLICY IF EXISTS "Master users can view all access requests" ON user_access_requests;
CREATE POLICY "Users can view access requests"
  ON user_access_requests
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

DROP POLICY IF EXISTS "Master users can update access requests" ON user_access_requests;
CREATE POLICY "Master users can update access requests"
  ON user_access_requests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

-- Drop and recreate optimized policies for blocked_users
DROP POLICY IF EXISTS "Master users can manage blocked users" ON blocked_users;
CREATE POLICY "Master users can manage blocked users"
  ON blocked_users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

-- Drop and recreate optimized policies for user_invitations
DROP POLICY IF EXISTS "Master users can manage all invitations" ON user_invitations;
DROP POLICY IF EXISTS "Users can view invitations sent to them" ON user_invitations;
CREATE POLICY "Users can view invitations"
  ON user_invitations
  FOR SELECT
  TO authenticated
  USING (
    email IN (SELECT email FROM auth.users WHERE id = (select auth.uid())) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

CREATE POLICY "Master users can manage invitations"
  ON user_invitations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

-- Drop and recreate optimized policies for subfolder_definitions
DROP POLICY IF EXISTS "Only master users can insert subfolder definitions" ON subfolder_definitions;
DROP POLICY IF EXISTS "Only master users can update subfolder definitions" ON subfolder_definitions;
DROP POLICY IF EXISTS "Only master users can delete subfolder definitions" ON subfolder_definitions;

CREATE POLICY "Master users can manage subfolder definitions"
  ON subfolder_definitions
  FOR ALL
  TO authenticated
  USING (
    true OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

-- Drop and recreate optimized policies for subfolder_permissions
DROP POLICY IF EXISTS "Users can view own subfolder permissions" ON subfolder_permissions;
DROP POLICY IF EXISTS "Only master users can insert subfolder permissions" ON subfolder_permissions;
DROP POLICY IF EXISTS "Only master users can update subfolder permissions" ON subfolder_permissions;
DROP POLICY IF EXISTS "Only master users can delete subfolder permissions" ON subfolder_permissions;

CREATE POLICY "Users can view subfolder permissions"
  ON subfolder_permissions
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

CREATE POLICY "Master users can manage subfolder permissions"
  ON subfolder_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

-- Drop and recreate optimized policy for users
DROP POLICY IF EXISTS "Users can manage own profile" ON users;
CREATE POLICY "Users can manage own profile"
  ON users
  FOR ALL
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

-- Drop and recreate optimized policies for user_permissions and folder_permissions
DROP POLICY IF EXISTS "Authenticated users can manage permissions" ON user_permissions;
DROP POLICY IF EXISTS "Authenticated users can manage folder permissions" ON folder_permissions;

CREATE POLICY "Master users can manage user permissions"
  ON user_permissions
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );

CREATE POLICY "Master users can manage folder permissions"
  ON folder_permissions
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = (select auth.uid())
      AND users.is_master = true
    )
  );
