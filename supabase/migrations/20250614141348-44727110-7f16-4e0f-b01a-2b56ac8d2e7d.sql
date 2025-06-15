
-- Modifier la table commercial_standards pour supporter plusieurs paramètres dans une norme
ALTER TABLE commercial_standards 
ADD COLUMN parameters jsonb DEFAULT '{}';

-- Ajouter des commentaires pour clarifier la nouvelle structure
COMMENT ON COLUMN commercial_standards.parameters IS 'Structure JSON: {"octane": {"min": 95, "max": 98}, "cetane": {"min": 45, "max": null}, ...}';

-- Optionnel : migrer les données existantes vers la nouvelle structure
UPDATE commercial_standards 
SET parameters = jsonb_build_object(
  parameter_name, 
  jsonb_build_object(
    'min', min_value,
    'max', max_value,
    'unit', unit
  )
)
WHERE parameter_name IS NOT NULL;

-- Créer un index pour améliorer les performances sur les requêtes de validation
CREATE INDEX idx_commercial_standards_product_dates 
ON commercial_standards(product_name, valid_from, valid_to);
