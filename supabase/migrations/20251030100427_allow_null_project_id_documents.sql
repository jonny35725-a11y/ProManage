/*
  # Allow NULL project_id in documents table

  1. Changes
    - Alter documents table to allow NULL project_id
    - This enables HMS documents and other non-project documents
    
  2. Security
    - RLS policies already handle security for both project and HMS documents
*/

-- Allow NULL project_id for HMS and other non-project documents
ALTER TABLE documents 
ALTER COLUMN project_id DROP NOT NULL;
