/*
  # Allow service role to update all users

  1. Changes
    - Add policy to allow service_role to update any user
    - This enables Edge Functions to update user data on behalf of master users
*/

-- Allow service_role to update any user (for Edge Functions)
CREATE POLICY "Service role can update all users"
  ON users
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);