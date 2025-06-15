
-- Table pour la gestion des travaux
CREATE TABLE work_management_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  equipment_type TEXT NOT NULL,
  equipment_list TEXT,
  tag_equipment TEXT,
  location TEXT,
  planned_action TEXT NOT NULL,
  responsible TEXT NOT NULL,
  realization_percentage INTEGER DEFAULT 0,
  delay_days TEXT,
  date_estimate DATE,
  realization_delay TEXT,
  comments TEXT,
  status TEXT DEFAULT 'pending',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les actions direction technique
CREATE TABLE technical_direction_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_date DATE NOT NULL,
  reason TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les sécurités by-passées
CREATE TABLE security_bypasses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  time TIME NOT NULL,
  author TEXT NOT NULL,
  function_role TEXT NOT NULL,
  securities TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les boucles de régulation
CREATE TABLE regulation_loops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  regulation TEXT NOT NULL,
  unit TEXT NOT NULL,
  status TEXT DEFAULT 'compliant',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les arrêts techniques programmés
CREATE TABLE technical_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stop_date DATE NOT NULL,
  unit TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les travaux des arrêts techniques
CREATE TABLE technical_stop_works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  technical_stop_id UUID REFERENCES technical_stops(id) ON DELETE CASCADE,
  demandeur TEXT NOT NULL,
  service_realisation TEXT,
  responsable TEXT NOT NULL,
  duree_estimee TEXT,
  date_debut DATE,
  delai TEXT,
  suivi_realisation TEXT,
  commentaire TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer RLS sur toutes les tables
ALTER TABLE work_management_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE technical_direction_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_bypasses ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulation_loops ENABLE ROW LEVEL SECURITY;
ALTER TABLE technical_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE technical_stop_works ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour permettre à tous les utilisateurs authentifiés de voir et modifier les données
CREATE POLICY "Allow authenticated users full access to work_management_entries" ON work_management_entries FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated users full access to technical_direction_actions" ON technical_direction_actions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated users full access to security_bypasses" ON security_bypasses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated users full access to regulation_loops" ON regulation_loops FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated users full access to technical_stops" ON technical_stops FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated users full access to technical_stop_works" ON technical_stop_works FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Insérer des données de test pour la gestion des travaux
INSERT INTO work_management_entries (date, equipment_type, equipment_list, tag_equipment, location, planned_action, responsible, realization_percentage, delay_days, date_estimate, realization_delay, comments, status) VALUES
('2024-01-15', 'Pompe', 'Pompe centrifuge', 'P-101', 'U-400 Distillation', 'Révision générale et remplacement des joints', 'Jean Dupont', 75, '3 jours', '2024-01-20', 'En cours - dans les délais', 'Attente pièces de rechange', 'in_progress'),
('2024-01-18', 'Vanne', 'Vanne de régulation', 'CV-201', 'U-500 Reforming', 'Étalonnage positionneur pneumatique', 'Marie Martin', 100, '1 jour', '2024-01-19', 'Terminé', 'Travaux terminés avec succès', 'completed'),
('2024-01-22', 'Échangeur', 'Échangeur à plaques', 'E-301', 'U-400 Distillation', 'Nettoyage chimique et test étanchéité', 'Ahmed Benali', 0, '2 jours', '2024-01-25', 'En attente arrêt unité', 'Programmé pour prochain arrêt', 'pending'),
('2024-01-25', 'Moteur', 'Moteur électrique', 'M-401', 'U-500 Reforming', 'Remplacement roulements et rebobinage', 'Sophie Rousseau', 30, '5 jours', '2024-01-30', 'Retard - manque personnel', 'Besoin d''un électricien spécialisé', 'delayed');

-- Insérer des données de test pour les actions direction technique
INSERT INTO technical_direction_actions (creation_date, reason) VALUES
('2024-01-10', 'Inspection sécurité suite incident pompe P-101'),
('2024-01-15', 'Audit qualité équipements critiques unité distillation'),
('2024-01-20', 'Revue performance énergétique des échangeurs thermiques'),
('2024-01-25', 'Évaluation programme maintenance préventive 2024');

-- Insérer des données de test pour les sécurités by-passées
INSERT INTO security_bypasses (date, time, author, function_role, securities, reason, status) VALUES
('2024-01-15', '14:30', 'Jean Dupont', 'Opérateur de quart', 'PSV-101, PSV-102 - Soupapes de sécurité', 'Maintenance préventive des équipements amont', 'active'),
('2024-01-20', '09:15', 'Marie Martin', 'Superviseur de production', 'SIS-201 - Système d''arrêt d''urgence', 'Test de fonctionnement système de sécurité', 'expired'),
('2024-02-05', '16:45', 'Ahmed Benali', 'Technicien instrumentation', 'LSH-301 - Détecteur niveau haut', 'Calibrage et étalonnage des instruments', 'active');

-- Insérer des données de test pour les boucles de régulation
INSERT INTO regulation_loops (date, regulation, unit, status) VALUES
('2024-01-18', 'PIC-101 - Régulation pression colonne distillation', 'U-400 Distillation', 'compliant'),
('2024-01-25', 'TIC-201 - Régulation température réacteur', 'U-500 Reforming', 'non_compliant'),
('2024-02-02', 'FIC-301 - Régulation débit alimentation', 'U-400 Distillation', 'compliant'),
('2024-02-10', 'LIC-401 - Régulation niveau ballon', 'U-500 Reforming', 'non_compliant');

-- Insérer des données de test pour les arrêts techniques
INSERT INTO technical_stops (stop_date, unit) VALUES
('2024-03-15', 'Distillation'),
('2024-04-20', 'Reforming');

-- Insérer des travaux pour les arrêts techniques
INSERT INTO technical_stop_works (technical_stop_id, demandeur, service_realisation, responsable, duree_estimee, date_debut, delai, suivi_realisation, commentaire) VALUES
((SELECT id FROM technical_stops WHERE stop_date = '2024-03-15'), 'Jean Dupont', 'Maintenance', 'Pierre Martin', '8h', '2024-03-15', '1 jour', 'En cours', 'Révision générale de la pompe P-101'),
((SELECT id FROM technical_stops WHERE stop_date = '2024-03-15'), 'Marie Claire', 'Électricité', 'Paul Durand', '4h', '2024-03-16', '0.5 jour', 'Terminé', 'Remplacement du moteur électrique'),
((SELECT id FROM technical_stops WHERE stop_date = '2024-04-20'), 'Ahmed Benali', 'Instrumentation', 'Sophie Rousseau', '6h', '2024-04-20', '1 jour', 'Planifié', 'Calibrage des instruments de mesure');
