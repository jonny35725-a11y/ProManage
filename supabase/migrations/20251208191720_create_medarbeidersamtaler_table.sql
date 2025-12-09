/*
  # Create medarbeidersamtaler (employee meetings) table

  1. New Tables
    - `medarbeidersamtaler`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key to employees)
      - `date` (date) - Date of the meeting
      - `period` (text) - Period covered (e.g., Q1 2024)
      - `goals` (text) - Goals for the period
      - `achievements` (text) - Achievements during the period
      - `challenges` (text) - Challenges encountered
      - `development` (text) - Development areas
      - `feedback` (text) - Manager feedback
      - `next_steps` (text) - Next steps and follow-up
      - `company_id` (uuid, foreign key to companies)
      - `created_by` (uuid, foreign key to users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `medarbeidersamtaler` table
    - Add policies for authenticated users to manage meetings within their company
*/

CREATE TABLE IF NOT EXISTS medarbeidersamtaler (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date date NOT NULL,
  period text NOT NULL,
  goals text NOT NULL DEFAULT '',
  achievements text NOT NULL DEFAULT '',
  challenges text DEFAULT '',
  development text DEFAULT '',
  feedback text DEFAULT '',
  next_steps text DEFAULT '',
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE medarbeidersamtaler ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view meetings in their company"
  ON medarbeidersamtaler
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create meetings in their company"
  ON medarbeidersamtaler
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update meetings in their company"
  ON medarbeidersamtaler
  FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete meetings in their company"
  ON medarbeidersamtaler
  FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_medarbeidersamtaler_employee_id ON medarbeidersamtaler(employee_id);
CREATE INDEX IF NOT EXISTS idx_medarbeidersamtaler_company_id ON medarbeidersamtaler(company_id);
CREATE INDEX IF NOT EXISTS idx_medarbeidersamtaler_date ON medarbeidersamtaler(date DESC);