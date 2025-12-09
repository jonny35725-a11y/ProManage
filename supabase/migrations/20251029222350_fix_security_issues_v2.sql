/*
  # Fix infinite recursion - Use security definer function

  1. Changes
    - Create a function to check if user is master
    - Use this function in policies to avoid recursion
*/

-- Create function to check if current user is master (security definer to bypass RLS)
CREATE OR REPLACE FUNCTION is_master_user()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(is_master, false)
  FROM users
  WHERE id = auth.uid();
$$;

-- Drop existing policies
DROP POLICY IF EXISTS "Master users can read all profiles" ON users;
DROP POLICY IF EXISTS "Master users can update all profiles" ON users;

-- Policy for master users to read all profiles
CREATE POLICY "Master users can read all profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (is_master_user() = true);

-- Policy for master users to update all profiles
CREATE POLICY "Master users can update all profiles"
  ON users
  FOR UPDATE
  TO authenticated
  USING (is_master_user() = true)
  WITH CHECK (is_master_user() = true);