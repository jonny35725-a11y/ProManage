/*
  # Add Master User Functionality

  1. Database Changes
    - Add `master_user_id` column to `users` table
    - Create `user_invitations` table for managing user invitations

  2. New Tables
    - `user_invitations`
      - `id` (uuid, primary key)
      - `email` (text, unique, not null)
      - `invited_by` (uuid, foreign key to auth.users)
      - `company_id` (uuid, foreign key to companies, nullable)
      - `role` (text, default 'member')
      - `status` (text, default 'pending')
      - `expires_at` (timestamp, default 7 days from now)
      - `created_at` (timestamp, default now)

  3. Security
    - Enable RLS on `user_invitations` table
    - Add policies for master users to manage invitations
    - Add policies for users to view their own invitations
*/

-- Add master_user_id column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'master_user_id'
  ) THEN
    ALTER TABLE users ADD COLUMN master_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create user_invitations table
CREATE TABLE IF NOT EXISTS user_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  invited_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
  role text DEFAULT 'member' NOT NULL,
  status text DEFAULT 'pending' NOT NULL,
  expires_at timestamptz DEFAULT (now() + interval '7 days') NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  
  CONSTRAINT user_invitations_role_check CHECK (role IN ('owner', 'member')),
  CONSTRAINT user_invitations_status_check CHECK (status IN ('pending', 'accepted', 'expired'))
);

-- Enable RLS on user_invitations
ALTER TABLE user_invitations ENABLE ROW LEVEL SECURITY;

-- Create policies for user_invitations
CREATE POLICY "Master users can manage all invitations"
  ON user_invitations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.is_master = true
    )
  );

CREATE POLICY "Users can view invitations sent to them"
  ON user_invitations
  FOR SELECT
  TO authenticated
  USING (email = auth.email());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS user_invitations_email_idx ON user_invitations(email);
CREATE INDEX IF NOT EXISTS user_invitations_invited_by_idx ON user_invitations(invited_by);
CREATE INDEX IF NOT EXISTS user_invitations_status_idx ON user_invitations(status);
CREATE INDEX IF NOT EXISTS users_master_user_id_idx ON users(master_user_id);