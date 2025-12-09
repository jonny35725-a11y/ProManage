/*
  # Add CRUD Permissions for Folders

  1. New Table
    - `folder_permissions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `folder_name` (text) - folder identifier (e.g., 'prosjekter', 'hms', 'ansatte')
      - `can_view` (boolean, default false) - can see and open folder
      - `can_create` (boolean, default false) - can create new items
      - `can_edit` (boolean, default false) - can edit existing items
      - `can_delete` (boolean, default false) - can delete items
      - `granted_by` (uuid, references auth.users) - master user who granted access
      - `notes` (text, optional) - admin notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `folder_permissions` table
    - Users can view their own folder permissions
    - All authenticated users can manage permissions (app handles master user logic)
  
  3. Notes
    - This replaces the simple allowed_folders array with granular CRUD permissions
    - Master users bypass all checks (handled in app logic)
    - Each folder permission is a separate row for easier management
*/

-- Create folder_permissions table
CREATE TABLE IF NOT EXISTS folder_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  folder_name text NOT NULL,
  can_view boolean DEFAULT false,
  can_create boolean DEFAULT false,
  can_edit boolean DEFAULT false,
  can_delete boolean DEFAULT false,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, folder_name)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_folder_permissions_user_id ON folder_permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_folder_permissions_folder_name ON folder_permissions(folder_name);

-- Enable RLS
ALTER TABLE folder_permissions ENABLE ROW LEVEL SECURITY;

-- Users can view their own folder permissions
CREATE POLICY "Users can view own folder permissions"
  ON folder_permissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- All authenticated users can manage folder permissions (app handles master user logic)
CREATE POLICY "Authenticated users can manage folder permissions"
  ON folder_permissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_folder_permissions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER folder_permissions_updated_at
  BEFORE UPDATE ON folder_permissions
  FOR EACH ROW
  EXECUTE FUNCTION update_folder_permissions_updated_at();
