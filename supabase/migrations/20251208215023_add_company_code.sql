/*
  # Add company_code to companies table

  1. Changes
    - Add `company_code` column to `companies` table (8-digit unique code)
    - Add unique constraint on `company_code`
    - Add index for faster lookups

  2. Notes
    - The company_code will be used for sharing companies instead of UUID
    - Each company will have a unique 8-digit code
*/

-- Add company_code column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'company_code'
  ) THEN
    ALTER TABLE companies ADD COLUMN company_code text UNIQUE;
  END IF;
END $$;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_companies_company_code ON companies(company_code);
