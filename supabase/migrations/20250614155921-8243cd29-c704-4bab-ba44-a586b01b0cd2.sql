
-- Supprimer l'ancienne table equipment_data si elle existe
DROP TABLE IF EXISTS public.equipment_data CASCADE;

-- Créer la table des équipements de base (pour référence)
CREATE TABLE public.equipment_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  equipment_tag TEXT NOT NULL UNIQUE,
  equipment_name TEXT NOT NULL,
  equipment_type TEXT NOT NULL CHECK (equipment_type IN ('moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre')),
  location TEXT NOT NULL CHECK (location IN ('U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800')),
  is_critical BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users
);

-- Créer la table des problèmes sur équipements
CREATE TABLE public.equipment_problems (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  equipment_type TEXT NOT NULL CHECK (equipment_type IN ('moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre')),
  equipment_tag TEXT NOT NULL,
  location TEXT NOT NULL CHECK (location IN ('U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800')),
  planned_action TEXT NOT NULL,
  responsible TEXT NOT NULL,
  completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  deadline DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users
);

-- Créer la table des incidents
CREATE TABLE public.equipment_incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  equipment_type TEXT NOT NULL CHECK (equipment_type IN ('moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre')),
  equipment_tag TEXT NOT NULL,
  location TEXT NOT NULL CHECK (location IN ('U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800')),
  incident_type TEXT NOT NULL CHECK (incident_type IN ('sans_arret', 'avec_arret')),
  planned_action TEXT NOT NULL,
  responsible TEXT NOT NULL,
  completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  deadline DATE,
  cause_analysis BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users
);

-- Créer la table des travaux
CREATE TABLE public.equipment_works (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_planned DATE NOT NULL,
  equipment_type TEXT NOT NULL CHECK (equipment_type IN ('moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre')),
  equipment_tag TEXT NOT NULL,
  location TEXT NOT NULL CHECK (location IN ('U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800')),
  planned_action TEXT NOT NULL,
  responsible TEXT NOT NULL,
  completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  deadline DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users
);

-- Créer la table de suivi de disponibilité
CREATE TABLE public.equipment_availability_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  equipment_tag TEXT NOT NULL,
  availability_status BOOLEAN NOT NULL,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reason TEXT,
  changed_by UUID REFERENCES auth.users
);

-- Activer RLS sur toutes les tables
ALTER TABLE public.equipment_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_availability_log ENABLE ROW LEVEL SECURITY;

-- Créer les politiques RLS (permettre la lecture à tous les utilisateurs authentifiés)
CREATE POLICY "Authenticated users can view equipment registry" ON public.equipment_registry FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert equipment registry" ON public.equipment_registry FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update equipment registry" ON public.equipment_registry FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete equipment registry" ON public.equipment_registry FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view equipment problems" ON public.equipment_problems FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert equipment problems" ON public.equipment_problems FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update equipment problems" ON public.equipment_problems FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete equipment problems" ON public.equipment_problems FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view equipment incidents" ON public.equipment_incidents FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert equipment incidents" ON public.equipment_incidents FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update equipment incidents" ON public.equipment_incidents FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete equipment incidents" ON public.equipment_incidents FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view equipment works" ON public.equipment_works FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert equipment works" ON public.equipment_works FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update equipment works" ON public.equipment_works FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete equipment works" ON public.equipment_works FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view availability log" ON public.equipment_availability_log FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert availability log" ON public.equipment_availability_log FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update availability log" ON public.equipment_availability_log FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete availability log" ON public.equipment_availability_log FOR DELETE USING (auth.role() = 'authenticated');

-- Créer des index pour améliorer les performances
CREATE INDEX idx_equipment_registry_tag ON public.equipment_registry(equipment_tag);
CREATE INDEX idx_equipment_registry_location ON public.equipment_registry(location);
CREATE INDEX idx_equipment_problems_tag ON public.equipment_problems(equipment_tag);
CREATE INDEX idx_equipment_problems_date ON public.equipment_problems(date_time);
CREATE INDEX idx_equipment_incidents_tag ON public.equipment_incidents(equipment_tag);
CREATE INDEX idx_equipment_incidents_date ON public.equipment_incidents(date_time);
CREATE INDEX idx_equipment_works_tag ON public.equipment_works(equipment_tag);
CREATE INDEX idx_equipment_works_date ON public.equipment_works(date_planned);
CREATE INDEX idx_availability_log_tag ON public.equipment_availability_log(equipment_tag);
CREATE INDEX idx_availability_log_date ON public.equipment_availability_log(changed_at);
