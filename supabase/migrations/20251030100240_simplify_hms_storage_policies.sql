/*
  # Simplify HMS Storage Policies

  1. Changes
    - Drop complex HMS storage policies with folder_permissions checks
    - Create simpler policies that check for authenticated user only
    - Security will be enforced at documents table level
    
  2. Security
    - Storage policies allow all authenticated users to access HMS files
    - Documents table RLS enforces folder_permissions checks
*/

-- Drop existing HMS policies
DROP POLICY IF EXISTS "Users can upload HMS files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view HMS files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update HMS files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete HMS files" ON storage.objects;

-- Create simpler policies for HMS files
CREATE POLICY "Users can upload HMS files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
  );

CREATE POLICY "Users can view HMS files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
  );

CREATE POLICY "Users can update HMS files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
  );

CREATE POLICY "Users can delete HMS files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
  );
