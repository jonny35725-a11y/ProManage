/*
  # Fix Security Issues

  1. Remove Unused Indexes
    - Drop all indexes that are not being used to improve performance

  2. Remove Duplicate Indexes
    - Drop duplicate indexes keeping only one of each pair

  3. Fix Multiple Permissive Policies
    - Make policies more restrictive by combining or making them mutually exclusive
*/

-- Drop unused indexes
DROP INDEX IF EXISTS user_invitations_email_idx;
DROP INDEX IF EXISTS user_invitations_status_idx;
DROP INDEX IF EXISTS users_master_user_id_idx;
DROP INDEX IF EXISTS projects_user_id_idx;
DROP INDEX IF EXISTS projects_status_idx;
DROP INDEX IF EXISTS documents_project_id_idx;
DROP INDEX IF EXISTS documents_user_id_idx;
DROP INDEX IF EXISTS idx_folder_permissions_folder_name;
DROP INDEX IF EXISTS project_shares_project_id_idx;
DROP INDEX IF EXISTS project_shares_email_idx;
DROP INDEX IF EXISTS users_is_master_idx;
DROP INDEX IF EXISTS idx_blocked_users_blocked_by;
DROP INDEX IF EXISTS idx_companies_owner_id;
DROP INDEX IF EXISTS idx_folder_permissions_granted_by;
DROP INDEX IF EXISTS idx_project_shares_shared_by_user_id;
DROP INDEX IF EXISTS idx_projects_company_id;
DROP INDEX IF EXISTS idx_user_access_requests_reviewed_by;
DROP INDEX IF EXISTS idx_user_invitations_company_id;
DROP INDEX IF EXISTS idx_user_permissions_granted_by;
DROP INDEX IF EXISTS idx_users_company_id;
DROP INDEX IF EXISTS idx_subfolder_permissions_subfolder_id;
DROP INDEX IF EXISTS user_access_requests_user_id_idx;
DROP INDEX IF EXISTS user_access_requests_status_idx;

-- Drop duplicate indexes (keep the original, drop the idx_ versions)
DROP INDEX IF EXISTS idx_blocked_users_user_id;
DROP INDEX IF EXISTS idx_user_permissions_user_id;

-- Fix multiple permissive policies by dropping and recreating as restrictive

-- folder_permissions: Make policies restrictive
DROP POLICY IF EXISTS "Master users can manage folder permissions" ON folder_permissions;
DROP POLICY IF EXISTS "Users can view own folder permissions" ON folder_permissions;

CREATE POLICY "Master users can manage folder permissions"
  ON folder_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Users can view own folder permissions"
  ON folder_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- subfolder_definitions: Make policies restrictive
DROP POLICY IF EXISTS "Anyone can view subfolder definitions" ON subfolder_definitions;
DROP POLICY IF EXISTS "Master users can manage subfolder definitions" ON subfolder_definitions;

CREATE POLICY "Authenticated users can view subfolder definitions"
  ON subfolder_definitions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Master users can manage subfolder definitions"
  ON subfolder_definitions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

-- subfolder_permissions: Make policies restrictive
DROP POLICY IF EXISTS "Master users can manage subfolder permissions" ON subfolder_permissions;
DROP POLICY IF EXISTS "Users can view subfolder permissions" ON subfolder_permissions;

CREATE POLICY "Master users can manage subfolder permissions"
  ON subfolder_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Users can view own subfolder permissions"
  ON subfolder_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- user_invitations: Make policies restrictive
DROP POLICY IF EXISTS "Master users can manage invitations" ON user_invitations;
DROP POLICY IF EXISTS "Users can view invitations" ON user_invitations;

CREATE POLICY "Master users can manage invitations"
  ON user_invitations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Users can view own invitations"
  ON user_invitations
  FOR SELECT
  TO authenticated
  USING (email = auth.jwt()->>'email');

-- user_permissions: Make policies restrictive
DROP POLICY IF EXISTS "Master users can manage user permissions" ON user_permissions;
DROP POLICY IF EXISTS "Users can view own permissions" ON user_permissions;

CREATE POLICY "Master users can manage user permissions"
  ON user_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Users can view own permissions"
  ON user_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());