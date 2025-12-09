/*
  # Simplify users RLS policies

  1. Changes
    - Remove recursive policies completely
    - Allow all authenticated users to read all user profiles
    - Only allow users to update their own profile
    - Master users will use service role for admin operations
*/

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Master users can read all profiles" ON users;
DROP POLICY IF EXISTS "Master users can update all profiles" ON users;
DROP POLICY IF EXISTS "Users can delete own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;

-- Allow all authenticated users to read all profiles (needed for master users to see managed users)
CREATE POLICY "Authenticated users can read all profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow users to insert their own profile during signup
CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Allow users to delete their own profile
CREATE POLICY "Users can delete own profile"
  ON users
  FOR DELETE
  TO authenticated
  USING (id = auth.uid());