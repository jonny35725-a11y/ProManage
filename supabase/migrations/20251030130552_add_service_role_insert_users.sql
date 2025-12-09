/*
  # Add service_role INSERT policy for users table

  1. Changes
    - Add INSERT policy for service_role to allow edge functions to create users
    
  2. Security
    - Only service_role (edge functions with service key) can insert any user
    - Authenticated users can still only insert their own profile
*/

CREATE POLICY "Service role can insert users"
  ON users
  FOR INSERT
  TO service_role
  WITH CHECK (true);
