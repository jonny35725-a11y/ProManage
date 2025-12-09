/*
  # Add is_master column to users table

  1. Changes
    - Add `is_master` boolean column to existing `users` table
    - Set default value to FALSE
    - Add index for better query performance

  2. Security
    - No changes to existing RLS policies needed
    - Column inherits existing security from users table
*/

-- Add is_master column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_master'
  ) THEN
    ALTER TABLE users ADD COLUMN is_master boolean DEFAULT FALSE;
  END IF;
END $$;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS users_is_master_idx ON users (is_master);