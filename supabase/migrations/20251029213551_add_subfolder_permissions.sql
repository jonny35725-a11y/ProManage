/*
  # Granulerte tilganger for undermapper

  ## Nye tabeller
  
  1. `subfolder_definitions`
     - Definerer alle tilgjengelige undermapper i systemet
     - `id` (uuid, primary key)
     - `parent_folder` (text) - hovedmappen (f.eks. 'ansatte', 'hms')
     - `subfolder_id` (text) - unik ID for undermappen (f.eks. 'ansatte_contracts')
     - `subfolder_name` (text) - visningsnavn (f.eks. 'Kontrakter')
     - `description` (text) - beskrivelse av undermappen
     - `created_at` (timestamptz)
  
  2. `subfolder_permissions`
     - Granulerte tilganger per bruker per undermappe
     - `id` (uuid, primary key)
     - `user_id` (uuid) - referanse til brukeren
     - `subfolder_id` (text) - referanse til undermappen
     - `can_view` (boolean) - kan se innhold
     - `can_create` (boolean) - kan opprette nye elementer
     - `can_upload` (boolean) - kan laste opp filer
     - `can_edit` (boolean) - kan redigere eksisterende
     - `can_delete` (boolean) - kan slette
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)
  
  ## Sikkerhet
  
  - RLS aktivert på begge tabeller
  - Kun master users kan administrere tilganger
  - Brukere kan se sine egne tilganger
*/

-- Opprett subfolder_definitions tabell
CREATE TABLE IF NOT EXISTS subfolder_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_folder text NOT NULL,
  subfolder_id text UNIQUE NOT NULL,
  subfolder_name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Opprett subfolder_permissions tabell
CREATE TABLE IF NOT EXISTS subfolder_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subfolder_id text NOT NULL,
  can_view boolean DEFAULT false,
  can_create boolean DEFAULT false,
  can_upload boolean DEFAULT false,
  can_edit boolean DEFAULT false,
  can_delete boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, subfolder_id)
);

-- Aktiver RLS
ALTER TABLE subfolder_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subfolder_permissions ENABLE ROW LEVEL SECURITY;

-- Policies for subfolder_definitions
CREATE POLICY "Anyone can view subfolder definitions"
  ON subfolder_definitions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only master users can insert subfolder definitions"
  ON subfolder_definitions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Only master users can update subfolder definitions"
  ON subfolder_definitions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Only master users can delete subfolder definitions"
  ON subfolder_definitions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

-- Policies for subfolder_permissions
CREATE POLICY "Users can view own subfolder permissions"
  ON subfolder_permissions
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Only master users can insert subfolder permissions"
  ON subfolder_permissions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Only master users can update subfolder permissions"
  ON subfolder_permissions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

CREATE POLICY "Only master users can delete subfolder permissions"
  ON subfolder_permissions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_master = true
    )
  );

-- Legg inn standard undermapper for hver hovedmappe
INSERT INTO subfolder_definitions (parent_folder, subfolder_id, subfolder_name, description) VALUES
  -- Ansatte undermapper
  ('ansatte', 'ansatte_contracts', 'Kontrakter', 'Arbeidskontrakter og avtaler'),
  ('ansatte', 'ansatte_absence', 'Fravær', 'Sykemeldinger og fraværsregistrering'),
  ('ansatte', 'ansatte_vehicles', 'Bilregister', 'Oversikt over firmabiler'),
  ('ansatte', 'ansatte_medarbeidersamtale', 'Medarbeidersamtaler', 'Dokumentasjon fra medarbeidersamtaler'),
  
  -- HMS undermapper
  ('hms', 'hms_avvik', 'Avvik', 'Avviksrapporter og oppfølging'),
  ('hms', 'hms_ros', 'ROS-analyser', 'Risiko- og sårbarhetsanalyser'),
  ('hms', 'hms_sja', 'SJA', 'Sikker jobbanalyser'),
  ('hms', 'hms_meetings', 'HMS-møter', 'Møtereferat fra HMS-møter'),
  ('hms', 'hms_training', 'Opplæring', 'HMS-opplæring og kurs'),
  ('hms', 'hms_emergency', 'Beredskap', 'Beredskapsplaner og prosedyrer'),
  ('hms', 'hms_equipment', 'Verneutstyr', 'Oversikt over verneutstyr'),
  ('hms', 'hms_tools', 'Verktøy', 'Verktøyregister og vedlikehold'),
  
  -- Prosjekter undermapper
  ('prosjekter', 'prosjekter_documents', 'Dokumenter', 'Prosjektdokumenter'),
  ('prosjekter', 'prosjekter_contracts', 'Kontrakter', 'Prosjektkontrakter'),
  ('prosjekter', 'prosjekter_changes', 'Endringsordre', 'Endringsordre og tilleggsarbeid'),
  ('prosjekter', 'prosjekter_maintenance', 'Vedlikeholdsplan', 'Vedlikeholdsplaner'),
  ('prosjekter', 'prosjekter_subcontractors', 'Underleverandører', 'Underleverandørinformasjon'),
  ('prosjekter', 'prosjekter_hms', 'HMS-dokumentasjon', 'HMS-relaterte prosjektdokumenter')
ON CONFLICT (subfolder_id) DO NOTHING;

-- Opprett funksjon for å oppdatere updated_at
CREATE OR REPLACE FUNCTION update_subfolder_permissions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Opprett trigger
DROP TRIGGER IF EXISTS update_subfolder_permissions_updated_at_trigger ON subfolder_permissions;
CREATE TRIGGER update_subfolder_permissions_updated_at_trigger
  BEFORE UPDATE ON subfolder_permissions
  FOR EACH ROW
  EXECUTE FUNCTION update_subfolder_permissions_updated_at();
