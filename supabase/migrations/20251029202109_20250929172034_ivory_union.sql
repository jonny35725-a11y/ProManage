/*
  # Add customer fields to projects table

  1. Changes
    - Add customer_name column (text)
    - Add customer_address column (text) 
    - Add customer_email column (text)
    - Add customer_phone column (text)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'customer_name'
  ) THEN
    ALTER TABLE projects ADD COLUMN customer_name text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'customer_address'
  ) THEN
    ALTER TABLE projects ADD COLUMN customer_address text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'customer_email'
  ) THEN
    ALTER TABLE projects ADD COLUMN customer_email text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'customer_phone'
  ) THEN
    ALTER TABLE projects ADD COLUMN customer_phone text;
  END IF;
END $$;