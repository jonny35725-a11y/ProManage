/*
  # Opprett likviditetsbudsjett kategorier system

  1. Nye tabeller
    - `likviditetsbudsjett_categories`
      - `id` (uuid, primary key)
      - `company_id` (uuid, referanse til companies)
      - `name` (text, navn på kategorien)
      - `type` (text, 'innbetaling' eller 'utbetaling')
      - `sort_order` (integer, for sortering)
      - `is_default` (boolean, om det er en standard kategori)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `likviditetsbudsjett_values`
      - `id` (uuid, primary key)
      - `company_id` (uuid, referanse til companies)
      - `category_id` (uuid, referanse til likviditetsbudsjett_categories)
      - `year` (integer)
      - `month` (integer, 1-12)
      - `amount` (numeric)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Sikkerhet
    - Aktiver RLS på begge tabeller
    - Policyer basert på company_id
*/

-- Opprett categories tabell
CREATE TABLE IF NOT EXISTS likviditetsbudsjett_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('innbetaling', 'utbetaling', 'ingaende')),
  sort_order integer NOT NULL DEFAULT 0,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Opprett values tabell
CREATE TABLE IF NOT EXISTS likviditetsbudsjett_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES likviditetsbudsjett_categories(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  amount numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(company_id, category_id, year, month)
);

-- Aktiver RLS
ALTER TABLE likviditetsbudsjett_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE likviditetsbudsjett_values ENABLE ROW LEVEL SECURITY;

-- Policyer for categories
CREATE POLICY "Users can read own company categories"
  ON likviditetsbudsjett_categories FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own company categories"
  ON likviditetsbudsjett_categories FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update own company categories"
  ON likviditetsbudsjett_categories FOR UPDATE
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

CREATE POLICY "Users can delete own company categories"
  ON likviditetsbudsjett_categories FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    ) AND is_default = false
  );

-- Policyer for values
CREATE POLICY "Users can read own company values"
  ON likviditetsbudsjett_values FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own company values"
  ON likviditetsbudsjett_values FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update own company values"
  ON likviditetsbudsjett_values FOR UPDATE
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

CREATE POLICY "Users can delete own company values"
  ON likviditetsbudsjett_values FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Indekser
CREATE INDEX IF NOT EXISTS idx_categories_company_id ON likviditetsbudsjett_categories(company_id);
CREATE INDEX IF NOT EXISTS idx_categories_type ON likviditetsbudsjett_categories(type);
CREATE INDEX IF NOT EXISTS idx_values_company_id ON likviditetsbudsjett_values(company_id);
CREATE INDEX IF NOT EXISTS idx_values_category_id ON likviditetsbudsjett_values(category_id);
CREATE INDEX IF NOT EXISTS idx_values_year_month ON likviditetsbudsjett_values(year, month);
