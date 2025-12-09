/*
  # Access Control System for Master Users

  1. New Tables
    - `user_access_requests` - Handles access requests from users
    - `user_permissions` - Defines what folders/sections users can access
    - `blocked_users` - Tracks blocked users

  2. Security
    - Enable RLS on all new tables
    - Add policies for master users to manage access
    - Add policies for users to view their own permissions

  3. Features
    - Request access system
    - Granular folder permissions
    - User blocking functionality
    - Master user approval workflow
*/

-- User access requests table
CREATE TABLE IF NOT EXISTS user_access_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  requested_folders text[] DEFAULT '{}',
  message text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- User permissions table
CREATE TABLE IF NOT EXISTS user_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  granted_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  allowed_folders text[] DEFAULT '{}',
  is_blocked boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Blocked users table
CREATE TABLE IF NOT EXISTS blocked_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  blocked_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text,
  blocked_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;

-- Policies for user_access_requests
CREATE POLICY "Users can create their own access requests"
  ON user_access_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own access requests"
  ON user_access_requests
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Master users can view all access requests"
  ON user_access_requests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.is_master = true
    )
  );

CREATE POLICY "Master users can update access requests"
  ON user_access_requests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.is_master = true
    )
  );

-- Policies for user_permissions
CREATE POLICY "Users can view their own permissions"
  ON user_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Master users can manage all permissions"
  ON user_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.is_master = true
    )
  );

-- Policies for blocked_users
CREATE POLICY "Master users can manage blocked users"
  ON blocked_users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.is_master = true
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS user_access_requests_user_id_idx ON user_access_requests(user_id);
CREATE INDEX IF NOT EXISTS user_access_requests_status_idx ON user_access_requests(status);
CREATE INDEX IF NOT EXISTS user_permissions_user_id_idx ON user_permissions(user_id);
CREATE INDEX IF NOT EXISTS blocked_users_user_id_idx ON blocked_users(user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for user_permissions
CREATE TRIGGER update_user_permissions_updated_at
  BEFORE UPDATE ON user_permissions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();