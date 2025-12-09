/*
  # Fix function permissions

  1. Changes
    - Grant execute permission on is_master_user function to authenticated users
*/

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION is_master_user() TO authenticated;