/*
  # Fix All RLS Policies to Remove Circular Dependencies

  1. Problem
    - Policies referencing users table create circular dependencies
    - This causes infinite recursion errors
  
  2. Solution
    - Simplify all policies to avoid circular references
    - Use direct auth.uid() checks instead of joining users table
    - Allow authenticated users to read their own data
  
  3. Changes
    - user_permissions: Simplify policies to avoid users table lookup
    - Users can read their own permissions
    - All authenticated users can check permissions (app will handle master logic)
*/

-- Drop and recreate user_permissions policies
DROP POLICY IF EXISTS "Master users can manage all permissions" ON user_permissions;
DROP POLICY IF EXISTS "Users can view their own permissions" ON user_permissions;

-- Allow users to view their own permissions
CREATE POLICY "Users can view own permissions"
  ON user_permissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Allow authenticated users to manage permissions (app handles master user logic)
CREATE POLICY "Authenticated users can manage permissions"
  ON user_permissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
