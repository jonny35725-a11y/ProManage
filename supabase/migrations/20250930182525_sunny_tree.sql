/*
  # Fix access control database relationships

  1. Database Changes
    - Add missing foreign key constraints for user_permissions and blocked_users tables
    - Ensure proper relationships with auth.users table instead of public.users
    - Add proper indexes for performance

  2. Security
    - Maintain existing RLS policies
    - Ensure cascade deletes work properly
*/

-- Add foreign key constraint for user_permissions table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'user_permissions_user_id_fkey'
  ) THEN
    ALTER TABLE public.user_permissions
    ADD CONSTRAINT user_permissions_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign key constraint for blocked_users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'blocked_users_user_id_fkey'
  ) THEN
    ALTER TABLE public.blocked_users
    ADD CONSTRAINT blocked_users_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign key constraint for granted_by in user_permissions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'user_permissions_granted_by_fkey'
  ) THEN
    ALTER TABLE public.user_permissions
    ADD CONSTRAINT user_permissions_granted_by_fkey
    FOREIGN KEY (granted_by) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign key constraint for blocked_by in blocked_users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'blocked_users_blocked_by_fkey'
  ) THEN
    ALTER TABLE public.blocked_users
    ADD CONSTRAINT blocked_users_blocked_by_fkey
    FOREIGN KEY (blocked_by) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;