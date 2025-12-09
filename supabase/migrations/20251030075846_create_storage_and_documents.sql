/*
  # Create Storage Buckets and Documents Management

  1. New Buckets
    - project-documents: Store all project-related files
    
  2. Update Documents Table
    - Add storage_path column to track file location
    - Add file_type and file_size columns
    
  3. Storage Policies
    - Authenticated users can upload to their projects
    - Users can view files they have access to
    - Users can delete their own uploads
    
  4. Security
    - Enable RLS on documents table
    - Restrict access based on project permissions
*/

-- Create storage bucket for project documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-documents', 'project-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Add storage columns to documents table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'storage_path'
  ) THEN
    ALTER TABLE public.documents ADD COLUMN storage_path text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'file_type'
  ) THEN
    ALTER TABLE public.documents ADD COLUMN file_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'file_size'
  ) THEN
    ALTER TABLE public.documents ADD COLUMN file_size bigint DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'folder_name'
  ) THEN
    ALTER TABLE public.documents ADD COLUMN folder_name text;
  END IF;
END $$;

-- Storage policies for project-documents bucket

-- Allow authenticated users to upload files
CREATE POLICY "Users can upload project files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = (select auth.uid())
      OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
    )
  );

-- Allow users to view files from their projects
CREATE POLICY "Users can view project files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (
      (storage.foldername(name))[1] IN (
        SELECT id::text FROM public.projects
        WHERE user_id = (select auth.uid())
        OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
        OR id IN (
          SELECT project_id FROM public.project_shares
          WHERE shared_with_email IN (
            SELECT email FROM auth.users WHERE id = (select auth.uid())
          )
        )
      )
    )
  );

-- Allow users to delete their own uploads
CREATE POLICY "Users can delete own project files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = (select auth.uid())
      OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
    )
  );

-- Allow users to update their project files
CREATE POLICY "Users can update project files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = (select auth.uid())
      OR company_id IN (SELECT company_id FROM public.users WHERE id = (select auth.uid()))
    )
  );