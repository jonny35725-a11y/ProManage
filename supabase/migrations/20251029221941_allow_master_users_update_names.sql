/*
  # Allow master users to update user names

  1. Changes
    - Add policy to allow master users to update any user's name
    - Keep existing policy for users to manage own profile
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Users can manage own profile" ON users;

-- Recreate policy for users to manage their own profile
CREATE POLICY "Users can manage own profile"
  ON users
  FOR ALL
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Add policy for master users to update any user
CREATE POLICY "Master users can update user profiles"
  ON users
  FOR UPDATE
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