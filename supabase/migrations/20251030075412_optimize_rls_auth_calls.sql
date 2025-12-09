/*
  # Optimize RLS policies with auth function calls

  1. Performance Optimization
    - Replace auth.uid() with (select auth.uid()) in RLS policies
    - Prevents re-evaluation for each row
    - Significantly improves query performance at scale

  2. Tables Updated
    - projects: 3 policies
    - users: 3 policies
    - user_permissions: 2 policies
    - folder_permissions: 2 policies
    - subfolder_definitions: 1 policy
    - subfolder_permissions: 2 policies
    - user_invitations: 2 policies
*/

-- Drop and recreate projects policies
DROP POLICY IF EXISTS "Users can manage own projects" ON public.projects;
DROP POLICY IF EXISTS "Company members can access projects" ON public.projects;
DROP POLICY IF EXISTS "Shared users can access projects" ON public.projects;

CREATE POLICY "Users can manage own projects"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Company members can access projects"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM public.users WHERE id = (select auth.uid())
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM public.users WHERE id = (select auth.uid())
    )
  );

CREATE POLICY "Shared users can access projects"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT project_id 
      FROM public.project_shares 
      WHERE shared_with_email IN (
        SELECT email FROM auth.users WHERE id = (select auth.uid())
      )
    )
  );

-- Drop and recreate users policies
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can delete own profile" ON public.users;

CREATE POLICY "Users can insert own profile"
  ON public.users
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Users can delete own profile"
  ON public.users
  FOR DELETE
  TO authenticated
  USING (id = (select auth.uid()));

-- Drop and recreate user_permissions policies
DROP POLICY IF EXISTS "Master users can manage user permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Users can view own permissions" ON public.user_permissions;

CREATE POLICY "Master users can manage user permissions"
  ON public.user_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

CREATE POLICY "Users can view own permissions"
  ON public.user_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Drop and recreate folder_permissions policies
DROP POLICY IF EXISTS "Master users can manage folder permissions" ON public.folder_permissions;
DROP POLICY IF EXISTS "Users can view own folder permissions" ON public.folder_permissions;

CREATE POLICY "Master users can manage folder permissions"
  ON public.folder_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

CREATE POLICY "Users can view own folder permissions"
  ON public.folder_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Drop and recreate subfolder_definitions policies
DROP POLICY IF EXISTS "Master users can manage subfolder definitions" ON public.subfolder_definitions;

CREATE POLICY "Master users can manage subfolder definitions"
  ON public.subfolder_definitions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

-- Drop and recreate subfolder_permissions policies
DROP POLICY IF EXISTS "Master users can manage subfolder permissions" ON public.subfolder_permissions;
DROP POLICY IF EXISTS "Users can view own subfolder permissions" ON public.subfolder_permissions;

CREATE POLICY "Master users can manage subfolder permissions"
  ON public.subfolder_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

CREATE POLICY "Users can view own subfolder permissions"
  ON public.subfolder_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Drop and recreate user_invitations policies
DROP POLICY IF EXISTS "Master users can manage invitations" ON public.user_invitations;
DROP POLICY IF EXISTS "Users can view own invitations" ON public.user_invitations;

CREATE POLICY "Master users can manage invitations"
  ON public.user_invitations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

CREATE POLICY "Users can view own invitations"
  ON public.user_invitations
  FOR SELECT
  TO authenticated
  USING (
    email IN (
      SELECT email FROM auth.users WHERE id = (select auth.uid())
    )
  );