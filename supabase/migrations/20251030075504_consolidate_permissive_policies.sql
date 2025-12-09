/*
  # Consolidate multiple permissive policies

  1. Performance & Clarity
    - Combine multiple permissive policies into single policies per action
    - Reduces policy evaluation overhead
    - Makes access control logic more explicit

  2. Changes
    - Projects: Consolidate SELECT, INSERT, UPDATE, DELETE policies
    - Folder permissions: Consolidate SELECT policies  
    - Subfolder definitions: Consolidate SELECT policies
    - Subfolder permissions: Consolidate SELECT policies
    - User invitations: Consolidate SELECT policies
    - User permissions: Consolidate SELECT policies

  Note: Multiple permissive policies work as OR logic. Consolidating them maintains
  the same access control while improving performance.
*/

-- Projects: Consolidate all access into action-specific policies
DROP POLICY IF EXISTS "Users can manage own projects" ON public.projects;
DROP POLICY IF EXISTS "Company members can access projects" ON public.projects;
DROP POLICY IF EXISTS "Shared users can access projects" ON public.projects;

CREATE POLICY "Users can view projects"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
    OR id IN (
      SELECT project_id 
      FROM public.project_shares 
      WHERE shared_with_email IN (
        SELECT email FROM auth.users WHERE id = (select auth.uid())
      )
    )
  );

CREATE POLICY "Users can insert projects"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
  );

CREATE POLICY "Users can update projects"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
  )
  WITH CHECK (
    user_id = (select auth.uid())
    OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
  );

CREATE POLICY "Users can delete projects"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
  );

-- Folder permissions: Consolidate SELECT policies
DROP POLICY IF EXISTS "Master users can manage folder permissions" ON public.folder_permissions;
DROP POLICY IF EXISTS "Users can view own folder permissions" ON public.folder_permissions;

CREATE POLICY "Users can view folder permissions"
  ON public.folder_permissions
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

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

-- Subfolder definitions: Consolidate SELECT policies
DROP POLICY IF EXISTS "Authenticated users can view subfolder definitions" ON public.subfolder_definitions;
DROP POLICY IF EXISTS "Master users can manage subfolder definitions" ON public.subfolder_definitions;

CREATE POLICY "Users can view subfolder definitions"
  ON public.subfolder_definitions
  FOR SELECT
  TO authenticated
  USING (true);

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

-- Subfolder permissions: Consolidate SELECT policies
DROP POLICY IF EXISTS "Master users can manage subfolder permissions" ON public.subfolder_permissions;
DROP POLICY IF EXISTS "Users can view own subfolder permissions" ON public.subfolder_permissions;

CREATE POLICY "Users can view subfolder permissions"
  ON public.subfolder_permissions
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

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

-- User invitations: Consolidate SELECT policies
DROP POLICY IF EXISTS "Master users can manage invitations" ON public.user_invitations;
DROP POLICY IF EXISTS "Users can view own invitations" ON public.user_invitations;

CREATE POLICY "Users can view invitations"
  ON public.user_invitations
  FOR SELECT
  TO authenticated
  USING (
    email IN (SELECT email FROM auth.users WHERE id = (select auth.uid()))
    OR EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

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

-- User permissions: Consolidate SELECT policies
DROP POLICY IF EXISTS "Master users can manage user permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Users can view own permissions" ON public.user_permissions;

CREATE POLICY "Users can view permissions"
  ON public.user_permissions
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = (select auth.uid()) AND is_master = true
    )
  );

CREATE POLICY "Master users can manage permissions"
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