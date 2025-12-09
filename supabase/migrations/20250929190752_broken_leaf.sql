/*
  # Add project dates to projects table

  1. Changes
    - Add `start_date` column to projects table (date type, nullable)
    - Add `end_date` column to projects table (date type, nullable)

  2. Notes
    - Both columns are nullable as they are optional fields
    - Using date type for simple date storage without time
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'start_date'
  ) THEN
    ALTER TABLE projects ADD COLUMN start_date date;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'end_date'
  ) THEN
    ALTER TABLE projects ADD COLUMN end_date date;
  END IF;
END $$;