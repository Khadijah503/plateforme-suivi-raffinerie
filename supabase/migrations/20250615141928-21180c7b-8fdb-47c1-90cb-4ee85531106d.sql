
-- Ajouter la colonne tonnage_brut_tj à la table yield_tracking
ALTER TABLE yield_tracking ADD COLUMN IF NOT EXISTS tonnage_brut_tj numeric;

-- Créer une table pour les normes de rendement (similaire à commercial_standards)
CREATE TABLE IF NOT EXISTS yield_standards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  product_name text NOT NULL,
  parameter_name text NOT NULL DEFAULT 'rendement',
  min_value numeric,
  max_value numeric,
  unit text DEFAULT '%',
  valid_from date DEFAULT CURRENT_DATE,
  valid_to date,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  parameters jsonb DEFAULT '{}'::jsonb
);

-- Insérer quelques normes de rendement par défaut
INSERT INTO yield_standards (product_name, min_value, max_value, unit) VALUES
('Butane', 3.0, 5.0, '%'),
('Essence Légère', 8.0, 12.0, '%'),
('Naphta', 12.0, 18.0, '%'),
('Kérosène', 18.0, 25.0, '%'),
('GOT', 35.0, 45.0, '%'),
('RSV', 22.0, 30.0, '%')
ON CONFLICT DO NOTHING;
