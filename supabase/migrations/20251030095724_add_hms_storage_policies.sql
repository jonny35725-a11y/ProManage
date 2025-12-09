/*
  # Add Storage Policies for HMS Documents

  1. Changes
    - Add INSERT policy for HMS documents (folder path starts with 'hms/')
    - Add SELECT policy for HMS documents 
    - Add UPDATE policy for HMS documents
    - Add DELETE policy for HMS documents

  2. Security
    - Only authenticated users can access HMS documents
    - Users must have folder_permissions for 'hms' folder
*/

-- Policy for uploading HMS documents
CREATE POLICY "Users can upload HMS files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
    AND EXISTS (
      SELECT 1 FROM folder_permissions 
      WHERE user_id = auth.uid() 
      AND folder_name = 'hms'
      AND can_create = true
    )
  );

-- Policy for viewing HMS documents
CREATE POLICY "Users can view HMS files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
    AND EXISTS (
      SELECT 1 FROM folder_permissions 
      WHERE user_id = auth.uid() 
      AND folder_name = 'hms'
      AND can_view = true
    )
  );

-- Policy for updating HMS documents
CREATE POLICY "Users can update HMS files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
    AND EXISTS (
      SELECT 1 FROM folder_permissions 
      WHERE user_id = auth.uid() 
      AND folder_name = 'hms'
      AND can_edit = true
    )
  );

-- Policy for deleting HMS documents
CREATE POLICY "Users can delete HMS files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-documents' 
    AND (storage.foldername(name))[1] = 'hms'
    AND EXISTS (
      SELECT 1 FROM folder_permissions 
      WHERE user_id = auth.uid() 
      AND folder_name = 'hms'
      AND can_delete = true
    )
  );
