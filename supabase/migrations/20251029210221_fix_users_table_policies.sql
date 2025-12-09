/*
  # Fix Users Table RLS Policies

  1. Problem
    - Infinite recursion in "Company members can view each other" policy
    - Policy queries users table within users table policy check
  
  2. Solution
    - Drop problematic policy
    - Keep simple policy: users can read/update their own profile
    - Master users and company access will be handled by application logic
  
  3. Security
    - Users can only access their own profile data
    - No circular dependencies in policies
*/

-- Drop the problematic policy causing infinite recursion
DROP POLICY IF EXISTS "Company members can view each other" ON users;

-- Drop duplicate policy
DROP POLICY IF EXISTS "users_own_profile" ON users;

-- Keep only the simple, safe policy
-- Users can manage own profile (already exists as "Users can manage own profile")
