/*
  # Add storage policies for employee documents

  1. Storage Policies
    - Allow authenticated users to upload employee documents
    - Allow authenticated users to read employee documents
    - Allow authenticated users to delete employee documents

  2. Notes
    - Employee documents are stored in `employees/` folder
    - All authenticated users can access employee documents
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update employee documents" ON storage.objects;

-- Allow authenticated users to insert/upload to employees folder
CREATE POLICY "Allow authenticated users to upload employee documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = 'employees'
);

-- Allow authenticated users to select/read from employees folder
CREATE POLICY "Allow authenticated users to read employee documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = 'employees'
);

-- Allow authenticated users to delete from employees folder
CREATE POLICY "Allow authenticated users to delete employee documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = 'employees'
);

-- Allow authenticated users to update in employees folder
CREATE POLICY "Allow authenticated users to update employee documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = 'employees'
)
WITH CHECK (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = 'employees'
);
