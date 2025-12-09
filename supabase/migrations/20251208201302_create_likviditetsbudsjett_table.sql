/*
  # Opprett likviditetsbudsjett tabell

  1. Ny tabell
    - `likviditetsbudsjett`
      - `id` (uuid, primary key)
      - `company_id` (uuid, referanse til companies)
      - `year` (integer, året for budsjettet)
      - `month` (integer, måneden 1-12)
      - `ingaende_beholdning` (numeric, inngående beholdning)
      - `salg` (numeric, salgsinntekter)
      - `annet_salg` (numeric, annet salg)
      - `andre_inntekter_1` (numeric)
      - `andre_inntekter_2` (numeric)
      - `andre_inntekter_3` (numeric)
      - `varekjop` (numeric, varekjøp)
      - `underleverandorer` (numeric)
      - `husleie` (numeric)
      - `stromregning` (numeric)
      - `telefon_internett` (numeric)
      - `lonnsutbetaling` (numeric)
      - `arbeidsgiveravgift` (numeric)
      - `mva_termin` (numeric)
      - `andre_utgifter_1` (numeric)
      - `andre_utgifter_2` (numeric)
      - `andre_utgifter_3` (numeric)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Sikkerhet
    - Aktiver RLS
    - Policyer for autentiserte brukere basert på company_id
*/

CREATE TABLE IF NOT EXISTS likviditetsbudsjett (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  ingaende_beholdning numeric DEFAULT 0,
  salg numeric DEFAULT 0,
  annet_salg numeric DEFAULT 0,
  andre_inntekter_1 numeric DEFAULT 0,
  andre_inntekter_2 numeric DEFAULT 0,
  andre_inntekter_3 numeric DEFAULT 0,
  varekjop numeric DEFAULT 0,
  underleverandorer numeric DEFAULT 0,
  husleie numeric DEFAULT 0,
  stromregning numeric DEFAULT 0,
  telefon_internett numeric DEFAULT 0,
  lonnsutbetaling numeric DEFAULT 0,
  arbeidsgiveravgift numeric DEFAULT 0,
  mva_termin numeric DEFAULT 0,
  andre_utgifter_1 numeric DEFAULT 0,
  andre_utgifter_2 numeric DEFAULT 0,
  andre_utgifter_3 numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(company_id, year, month)
);

ALTER TABLE likviditetsbudsjett ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own company likviditetsbudsjett"
  ON likviditetsbudsjett FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own company likviditetsbudsjett"
  ON likviditetsbudsjett FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update own company likviditetsbudsjett"
  ON likviditetsbudsjett FOR UPDATE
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

CREATE POLICY "Users can delete own company likviditetsbudsjett"
  ON likviditetsbudsjett FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_likviditetsbudsjett_company_id ON likviditetsbudsjett(company_id);
CREATE INDEX IF NOT EXISTS idx_likviditetsbudsjett_year_month ON likviditetsbudsjett(year, month);
