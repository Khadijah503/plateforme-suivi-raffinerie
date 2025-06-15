
-- Supprimer la colonne tonnage_brut_tj car c'est la même chose que crude_processed_tj
ALTER TABLE yield_tracking DROP COLUMN IF EXISTS tonnage_brut_tj;

-- Supprimer la colonne color_code car elle sera calculée automatiquement
ALTER TABLE yield_tracking DROP COLUMN IF EXISTS color_code;

-- Supprimer les données existantes des normes de rendement pour les recréer
DELETE FROM yield_standards;

-- Modifier la structure de yield_standards pour qu'elle ressemble à commercial_standards
ALTER TABLE yield_standards DROP COLUMN IF EXISTS min_value;
ALTER TABLE yield_standards DROP COLUMN IF EXISTS max_value;
ALTER TABLE yield_standards DROP COLUMN IF EXISTS unit;
ALTER TABLE yield_standards DROP COLUMN IF EXISTS parameter_name;

-- Ajouter les nouvelles colonnes similaires à commercial_standards
ALTER TABLE yield_standards ADD COLUMN IF NOT EXISTS standard_name text NOT NULL DEFAULT '';
ALTER TABLE yield_standards ADD COLUMN IF NOT EXISTS parameters jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE yield_standards ADD COLUMN IF NOT EXISTS description text;

-- Supprimer l'ancienne colonne product_name car on va utiliser parameters
ALTER TABLE yield_standards DROP COLUMN IF EXISTS product_name;

-- Insérer un exemple de norme de rendement avec la nouvelle structure
INSERT INTO yield_standards (standard_name, parameters, valid_from, description) VALUES
('Norme Rendements Standard 2024', 
 '{
   "butane": {"min": 2, "max": 5, "unit": "%"},
   "naphta": {"min": 1, "max": 10, "unit": "%"},
   "essence_legere": {"min": 8, "max": 12, "unit": "%"},
   "kerosene": {"min": 18, "max": 25, "unit": "%"},
   "got": {"min": 35, "max": 45, "unit": "%"},
   "rsv": {"min": 22, "max": 30, "unit": "%"}
 }'::jsonb,
 CURRENT_DATE,
 'Normes de rendement standard pour tous les produits');
