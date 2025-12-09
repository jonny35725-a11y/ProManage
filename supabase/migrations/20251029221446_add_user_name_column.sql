/*
  # Add name column to users table

  1. Changes
    - Add `name` column to `users` table to store user's display name
    - Allow null initially for existing users
    - Add default value as empty string
*/

-- Add name column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'name'
  ) THEN
    ALTER TABLE users ADD COLUMN name text DEFAULT '';
  END IF;
END $$;