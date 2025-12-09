/*
  # Add invited_by column to users table

  1. Changes
    - Add invited_by column to track which master user created this user
    
  2. Security
    - Column is optional (can be null for users not created by master users)
    - References users table (self-referencing foreign key)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'invited_by'
  ) THEN
    ALTER TABLE users ADD COLUMN invited_by uuid REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;
