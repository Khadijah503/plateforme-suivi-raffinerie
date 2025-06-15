
-- Supprimer le champ is_critical de la table equipment_registry
ALTER TABLE public.equipment_registry DROP COLUMN IF EXISTS is_critical;

-- Mettre à jour les données existantes pour s'assurer qu'elles sont cohérentes
-- (pas besoin de modification puisqu'on supprime juste une colonne)
