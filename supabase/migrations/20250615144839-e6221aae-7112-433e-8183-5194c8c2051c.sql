
-- Supprimer la colonne non_conformities de yield_tracking car elle sera calculée
ALTER TABLE yield_tracking DROP COLUMN IF EXISTS non_conformities;

-- Ajouter les colonnes pour la charge traitée si elles n'existent pas déjà
ALTER TABLE yield_tracking ADD COLUMN IF NOT EXISTS crude_processed_th numeric;
ALTER TABLE yield_tracking ADD COLUMN IF NOT EXISTS crude_processed_tj numeric;
