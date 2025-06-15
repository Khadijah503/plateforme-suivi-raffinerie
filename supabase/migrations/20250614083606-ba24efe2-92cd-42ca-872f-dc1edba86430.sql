
-- Supprimer les colonnes non spécifiées du cahier des charges dans water_treatment_data
ALTER TABLE water_treatment_data 
DROP COLUMN IF EXISTS pressure,
DROP COLUMN IF EXISTS flow_rate,
DROP COLUMN IF EXISTS temperature;

-- Supprimer et recréer la table water_parameter_limits avec les bonnes spécifications
DROP TABLE IF EXISTS water_parameter_limits CASCADE;

CREATE TABLE water_parameter_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  parameter_name TEXT NOT NULL,
  equipment_type TEXT NOT NULL, -- 'circulation' ou 'chaudiere'
  min_value NUMERIC,
  max_value NUMERIC,
  unit TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insérer les spécifications pour l'eau de refroidissement (circulation)
INSERT INTO water_parameter_limits (parameter_name, equipment_type, min_value, max_value, unit) VALUES
('ph_level', 'circulation', 8.1, 8.3, ''),
('ta_level', 'circulation', 20, 40, '°F'),
('tac_level', 'circulation', 40, 70, '°F'),
('cond_level', 'circulation', NULL, 1500, 'µs/cm'),
('th_level', 'circulation', NULL, 0.2, 'mg/l'),
('sio2_level', 'circulation', NULL, 150, 'mg/l'),
('chlore_libre', 'circulation', NULL, 0.2, 'mg/l');

-- Insérer les spécifications pour les chaudières/générateurs de vapeur
INSERT INTO water_parameter_limits (parameter_name, equipment_type, min_value, max_value, unit) VALUES
('ph_level', 'chaudiere', 10.5, 12, ''),
('ta_level', 'chaudiere', 30, 60, '°F'),
('tac_level', 'chaudiere', 60, 120, '°F'),
('cond_level', 'chaudiere', NULL, 5000, 'µs/cm'),
('sio2_level', 'chaudiere', 20, 40, 'mg/l'),
('phosphates', 'chaudiere', 30, 60, 'mg/l');

-- Ajouter une contrainte pour s'assurer que les équipements de type chaudière ont un numéro
ALTER TABLE water_treatment_data 
ADD CONSTRAINT check_chaudiere_number 
CHECK (equipment_type != 'chaudiere' OR chaudiere_number IS NOT NULL);

-- Mettre à jour les données existantes pour utiliser les bons tags de chaudières
UPDATE water_treatment_data 
SET equipment_name = CASE 
  WHEN equipment_type = 'chaudiere' AND chaudiere_number = 1 THEN 'H302N'
  WHEN equipment_type = 'chaudiere' AND chaudiere_number = 2 THEN 'H341'
  WHEN equipment_type = 'chaudiere' AND chaudiere_number = 3 THEN 'E143'
  WHEN equipment_type = 'chaudiere' AND chaudiere_number = 4 THEN 'D242'
  ELSE equipment_name
END
WHERE equipment_type = 'chaudiere';
