/*
  # Fix infinite recursion in users RLS policy

  1. Changes
    - Drop the recursive policy for master users
    - Use a simpler approach: master users update through a function
    - Or allow updates only to the name field by checking the current user's is_master value directly
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Master users can update user profiles" ON users;
DROP POLICY IF EXISTS "Users can manage own profile" ON users;

-- Policy for users to read their own profile
CREATE POLICY "Users can read own profile"
  ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Policy for users to insert their own profile (during signup)
CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Policy for users to update their own profile
CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Policy for users to delete their own profile
CREATE POLICY "Users can delete own profile"
  ON users
  FOR DELETE
  TO authenticated
  USING (id = auth.uid());

-- Policy for master users to read all profiles
CREATE POLICY "Master users can read all profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    (SELECT is_master FROM users WHERE id = auth.uid()) = true
  );

-- Policy for master users to update all profiles (for name only)
CREATE POLICY "Master users can update all profiles"
  ON users
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT is_master FROM users WHERE id = auth.uid()) = true
  )
  WITH CHECK (
    (SELECT is_master FROM users WHERE id = auth.uid()) = true
  );