export interface User {
  id: string;
  email: string;
  name?: string;
  company_id?: string;
  role: 'owner' | 'member';
  is_master?: boolean;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  owner_id: string;
  company_code?: string;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: 'til_prising' | 'aktive' | 'pabegynt' | 'ventende' | 'ferdigstilte';
  created_at: string;
  updated_at: string;
  user_id: string;
  company_id?: string;
  customer_name?: string;
  customer_address?: string;
  customer_email?: string;
  customer_phone?: string;
  start_date?: string;
  end_date?: string;
}

export interface Document {
  id: string;
  project_id: string;
  folder_name: string;
  file_name: string;
  file_path: string;
  file_size: number;
  created_at: string;
  user_id: string;
}

export interface ProjectShare {
  id: string;
  project_id: string;
  shared_with_email: string;
  shared_by_user_id: string;
  permissions: 'read' | 'write';
  created_at: string;
}

export interface ProjectFolder {
  name: string;
  icon: string;
  description: string;
}

export const PROJECT_FOLDERS: { [key: string]: ProjectFolder[] } = {
  aktive: [
    { name: 'Tilbud', icon: 'FileText', description: 'Tilbudsdokumenter' },
    { name: 'Faktura', icon: 'Receipt', description: 'Fakturaer og regninger' },
    { name: 'Beskrivelser', icon: 'FileText', description: 'Prosjektbeskrivelser' },
    { name: 'Tegninger', icon: 'Image', description: 'Tegninger og planer' },
    { name: 'Underlevrandør', icon: 'Calculator', description: 'Underlevrandør dokumenter' },
    { name: 'Bilder', icon: 'Camera', description: 'Prosjektbilder og foto' },
    { name: 'Kalkulasjon', icon: 'Calculator', description: 'Kalkulasjoner og beregninger' },
    { name: 'Endringsskjema', icon: 'Edit', description: 'Endringsskjemaer' },
    { name: 'Vedlikeholdsplan', icon: 'Calendar', description: 'Vedlikeholdsplaner' },
    { name: 'FDV', icon: 'Book', description: 'Forvaltning, drift og vedlikehold' },
    { name: 'Montering anvisninger', icon: 'Wrench', description: 'Monteringsanvisninger' },
    { name: 'Byggforsk', icon: 'CheckCircle', description: 'Byggforsk' },
    { name: 'HMS', icon: 'Shield', description: 'HMS dokumenter' },
    { name: 'Kontrakt', icon: 'FileText', description: 'Kontrakter og avtaler' }
  ],
  til_prising: [
    { name: 'Tilbud', icon: 'FileText', description: 'Tilbudsdokumenter' },
    { name: 'Tegninger', icon: 'Image', description: 'Tegninger og planer' },
    { name: 'Beskrivelser', icon: 'FileText', description: 'Prosjektbeskrivelser' },
    { name: 'Pristilbuder', icon: 'Calculator', description: 'Pristilbud og kalkulasjoner' },
    { name: 'Bilder', icon: 'Camera', description: 'Prosjektbilder og foto' },
    { name: 'Kalkulasjon', icon: 'Calculator', description: 'Kalkulasjoner og beregninger' },
    { name: 'Kontrakt', icon: 'FileText', description: 'Kontrakter og avtaler' }
  ],
  pabegynt: [
    { name: 'Tilbud', icon: 'FileText', description: 'Tilbudsdokumenter' },
    { name: 'Faktura', icon: 'Receipt', description: 'Fakturaer og regninger' },
    { name: 'Beskrivelser', icon: 'FileText', description: 'Prosjektbeskrivelser' },
    { name: 'Tegninger', icon: 'Image', description: 'Tegninger og planer' },
    { name: 'Underlevrandør', icon: 'Calculator', description: 'Underlevrandør dokumenter' },
    { name: 'Bilder', icon: 'Camera', description: 'Prosjektbilder og foto' },
    { name: 'Kalkulasjon', icon: 'Calculator', description: 'Kalkulasjoner og beregninger' },
    { name: 'Endringsskjema', icon: 'Edit', description: 'Endringsskjemaer' },
    { name: 'Vedlikeholdsplan', icon: 'Calendar', description: 'Vedlikeholdsplaner' },
    { name: 'FDV', icon: 'Book', description: 'Forvaltning, drift og vedlikehold' },
    { name: 'Montering anvisninger', icon: 'Wrench', description: 'Monteringsanvisninger' },
    { name: 'Byggforsk', icon: 'CheckCircle', description: 'Byggforsk' },
    { name: 'HMS', icon: 'Shield', description: 'HMS dokumenter' },
    { name: 'Kontrakt', icon: 'FileText', description: 'Kontrakter og avtaler' }
  ],
  ferdigstilte: [
    { name: 'Tilbud', icon: 'FileText', description: 'Tilbudsdokumenter' },
    { name: 'Faktura', icon: 'Receipt', description: 'Fakturaer og regninger' },
    { name: 'Beskrivelser', icon: 'FileText', description: 'Prosjektbeskrivelser' },
    { name: 'Tegninger', icon: 'Image', description: 'Tegninger og planer' },
    { name: 'Underlevrandør', icon: 'Calculator', description: 'Underlevrandør dokumenter' },
    { name: 'Bilder', icon: 'Camera', description: 'Prosjektbilder og foto' },
    { name: 'Kalkulasjon', icon: 'Calculator', description: 'Kalkulasjoner og beregninger' },
    { name: 'Endringsskjema', icon: 'Edit', description: 'Endringsskjemaer' },
    { name: 'Vedlikeholdsplan', icon: 'Calendar', description: 'Vedlikeholdsplaner' },
    { name: 'FDV', icon: 'Book', description: 'Forvaltning, drift og vedlikehold' },
    { name: 'Montering anvisninger', icon: 'Wrench', description: 'Monteringsanvisninger' },
    { name: 'Byggforsk', icon: 'CheckCircle', description: 'Byggforsk' },
    { name: 'HMS', icon: 'Shield', description: 'HMS dokumenter' },
    { name: 'Kontrakt', icon: 'FileText', description: 'Kontrakter og avtaler' },
    { name: 'Prosjektdokumentasjon', icon: 'FileText', description: 'Komplett prosjektdokumentasjon for kunde' }
  ],
  hms: [
    { name: 'ROS', icon: 'AlertTriangle', description: 'Risikovurderinger' },
    { name: 'SJA', icon: 'ClipboardCheck', description: 'Sikre Jobb Analyser' },
    { name: 'Avvik', icon: 'FileText', description: 'Avviksskjemaer' },
    { name: 'Mannskapsliste', icon: 'Users', description: 'Mannskapslister' }
  ]
};