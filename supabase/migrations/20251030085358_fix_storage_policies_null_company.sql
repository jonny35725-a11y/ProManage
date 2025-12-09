/*
  # Fix Storage Policies to Handle NULL company_id
  
  1. Changes
    - Drop and recreate storage policies to properly handle cases where company_id is NULL
    - Ensure users can upload to projects they own directly
    - Handle shared projects correctly
    
  2. Security
    - Maintain strict RLS policies
    - Allow access based on project ownership or company membership
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can upload project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update project files" ON storage.objects;

-- Recreate upload policy with better NULL handling
CREATE POLICY "Users can upload project files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = auth.uid()
      OR (
        company_id IS NOT NULL 
        AND company_id IN (
          SELECT company_id FROM public.users 
          WHERE id = auth.uid() AND company_id IS NOT NULL
        )
      )
    )
  );

-- Recreate view policy with better NULL handling
CREATE POLICY "Users can view project files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = auth.uid()
      OR (
        company_id IS NOT NULL 
        AND company_id IN (
          SELECT company_id FROM public.users 
          WHERE id = auth.uid() AND company_id IS NOT NULL
        )
      )
      OR id IN (
        SELECT project_id FROM public.project_shares
        WHERE shared_with_email IN (
          SELECT email FROM auth.users WHERE id = auth.uid()
        )
      )
    )
  );

-- Recreate delete policy with better NULL handling
CREATE POLICY "Users can delete own project files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = auth.uid()
      OR (
        company_id IS NOT NULL 
        AND company_id IN (
          SELECT company_id FROM public.users 
          WHERE id = auth.uid() AND company_id IS NOT NULL
        )
      )
    )
  );

-- Recreate update policy with better NULL handling
CREATE POLICY "Users can update project files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.projects
      WHERE user_id = auth.uid()
      OR (
        company_id IS NOT NULL 
        AND company_id IN (
          SELECT company_id FROM public.users 
          WHERE id = auth.uid() AND company_id IS NOT NULL
        )
      )
    )
  );
