/*
  # Populate company_code for existing companies

  1. Changes
    - Generate unique 8-digit codes for companies that don't have one yet
    - Uses a function to generate codes and populate them
  
  2. Notes
    - This ensures all existing companies get a company_code
    - Each code is guaranteed to be unique
*/

-- Function to generate a random 8-digit code
CREATE OR REPLACE FUNCTION generate_company_code()
RETURNS text AS $$
DECLARE
  new_code text;
  code_exists boolean;
BEGIN
  LOOP
    -- Generate random 8-digit number
    new_code := LPAD(FLOOR(RANDOM() * 90000000 + 10000000)::text, 8, '0');
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM companies WHERE company_code = new_code) INTO code_exists;
    
    -- Exit loop if code is unique
    IF NOT code_exists THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Update all companies without a company_code
UPDATE companies
SET company_code = generate_company_code()
WHERE company_code IS NULL;

-- Make company_code NOT NULL now that all companies have one
ALTER TABLE companies ALTER COLUMN company_code SET NOT NULL;

-- Drop the temporary function
DROP FUNCTION IF EXISTS generate_company_code();
