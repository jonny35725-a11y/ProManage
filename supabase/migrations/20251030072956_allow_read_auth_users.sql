/*
  # Allow reading auth.users table

  1. Changes
    - Grant SELECT permission on auth.users to authenticated users
    - This allows the app to read user email and id from auth.users table
  
  2. Security
    - Only SELECT permission is granted
    - Only for authenticated users
    - No modification permissions
*/

-- Grant SELECT on auth.users to authenticated users
GRANT SELECT ON auth.users TO authenticated;

-- Also ensure anon role can't access it
REVOKE ALL ON auth.users FROM anon;