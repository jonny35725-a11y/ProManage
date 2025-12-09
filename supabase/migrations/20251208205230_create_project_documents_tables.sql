/*
  # Create project documents tables

  1. New Tables
    - `maintenance_plans` - Stores maintenance plans for projects
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text)
      - `valid_from` (date)
      - `valid_to` (date, nullable)
      - `items` (jsonb) - Array of maintenance items
      - `general_notes` (text, nullable)
      - `contact_info` (text, nullable)
      - `company_id` (uuid, foreign key)
      - `created_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `change_orders` - Stores change order forms
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `order_number` (text)
      - `date` (date)
      - `description` (text)
      - `reason` (text)
      - `original_work` (text)
      - `new_work` (text)
      - `original_price` (numeric)
      - `new_price` (numeric)
      - `price_change` (numeric)
      - `time_impact` (text, nullable)
      - `status` (text) - draft, sent, approved, rejected
      - `sent_at` (timestamptz, nullable)
      - `approved_at` (timestamptz, nullable)
      - `company_id` (uuid, foreign key)
      - `created_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `project_descriptions` - Stores project descriptions
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text)
      - `scope` (text)
      - `deliverables` (jsonb) - Array of deliverables
      - `timeline` (text, nullable)
      - `requirements` (jsonb) - Array of requirements
      - `materials` (jsonb) - Array of materials
      - `work_process` (text, nullable)
      - `quality_standards` (text, nullable)
      - `safety_requirements` (text, nullable)
      - `notes` (text, nullable)
      - `company_id` (uuid, foreign key)
      - `created_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `subcontractors` - Stores subcontractor information
      - `id` (uuid, primary key)
      - `company_id` (uuid, foreign key)
      - `name` (text)
      - `contact_person` (text)
      - `email` (text)
      - `phone` (text)
      - `address` (text)
      - `specialty` (text)
      - `description` (text)
      - `website` (text, nullable)
      - `org_number` (text, nullable)
      - `created_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `quotes` - Stores price quotes from subcontractors
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key, nullable)
      - `subcontractor_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text)
      - `amount` (numeric)
      - `valid_until` (date)
      - `work_scope` (text)
      - `delivery_time` (text)
      - `terms` (text)
      - `status` (text) - pending, accepted, rejected, expired
      - `received_at` (timestamptz)
      - `notes` (text, nullable)
      - `company_id` (uuid, foreign key)
      - `created_by` (uuid, foreign key)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users within same company
*/

-- Create maintenance_plans table
CREATE TABLE IF NOT EXISTS maintenance_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  valid_from date NOT NULL,
  valid_to date,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  general_notes text DEFAULT '',
  contact_info text DEFAULT '',
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE maintenance_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view maintenance plans in their company"
  ON maintenance_plans FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create maintenance plans in their company"
  ON maintenance_plans FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update maintenance plans in their company"
  ON maintenance_plans FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete maintenance plans in their company"
  ON maintenance_plans FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Create change_orders table
CREATE TABLE IF NOT EXISTS change_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  order_number text NOT NULL,
  date date NOT NULL,
  description text NOT NULL,
  reason text NOT NULL DEFAULT '',
  original_work text NOT NULL DEFAULT '',
  new_work text NOT NULL DEFAULT '',
  original_price numeric NOT NULL DEFAULT 0,
  new_price numeric NOT NULL DEFAULT 0,
  price_change numeric NOT NULL DEFAULT 0,
  time_impact text DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved', 'rejected')),
  sent_at timestamptz,
  approved_at timestamptz,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE change_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view change orders in their company"
  ON change_orders FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create change orders in their company"
  ON change_orders FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update change orders in their company"
  ON change_orders FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete change orders in their company"
  ON change_orders FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Create project_descriptions table
CREATE TABLE IF NOT EXISTS project_descriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  scope text NOT NULL DEFAULT '',
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  timeline text DEFAULT '',
  requirements jsonb NOT NULL DEFAULT '[]'::jsonb,
  materials jsonb NOT NULL DEFAULT '[]'::jsonb,
  work_process text DEFAULT '',
  quality_standards text DEFAULT '',
  safety_requirements text DEFAULT '',
  notes text DEFAULT '',
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE project_descriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view project descriptions in their company"
  ON project_descriptions FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create project descriptions in their company"
  ON project_descriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update project descriptions in their company"
  ON project_descriptions FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete project descriptions in their company"
  ON project_descriptions FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Create subcontractors table
CREATE TABLE IF NOT EXISTS subcontractors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  contact_person text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL DEFAULT '',
  specialty text NOT NULL,
  description text NOT NULL DEFAULT '',
  website text DEFAULT '',
  org_number text DEFAULT '',
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subcontractors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view subcontractors in their company"
  ON subcontractors FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create subcontractors in their company"
  ON subcontractors FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update subcontractors in their company"
  ON subcontractors FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete subcontractors in their company"
  ON subcontractors FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Create quotes table
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  subcontractor_id uuid REFERENCES subcontractors(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  amount numeric NOT NULL DEFAULT 0,
  valid_until date NOT NULL,
  work_scope text NOT NULL DEFAULT '',
  delivery_time text NOT NULL DEFAULT '',
  terms text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
  received_at timestamptz DEFAULT now(),
  notes text DEFAULT '',
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view quotes in their company"
  ON quotes FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create quotes in their company"
  ON quotes FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update quotes in their company"
  ON quotes FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete quotes in their company"
  ON quotes FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_maintenance_plans_project_id ON maintenance_plans(project_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_plans_company_id ON maintenance_plans(company_id);
CREATE INDEX IF NOT EXISTS idx_change_orders_project_id ON change_orders(project_id);
CREATE INDEX IF NOT EXISTS idx_change_orders_company_id ON change_orders(company_id);
CREATE INDEX IF NOT EXISTS idx_project_descriptions_project_id ON project_descriptions(project_id);
CREATE INDEX IF NOT EXISTS idx_project_descriptions_company_id ON project_descriptions(company_id);
CREATE INDEX IF NOT EXISTS idx_subcontractors_company_id ON subcontractors(company_id);
CREATE INDEX IF NOT EXISTS idx_quotes_project_id ON quotes(project_id);
CREATE INDEX IF NOT EXISTS idx_quotes_subcontractor_id ON quotes(subcontractor_id);
CREATE INDEX IF NOT EXISTS idx_quotes_company_id ON quotes(company_id);