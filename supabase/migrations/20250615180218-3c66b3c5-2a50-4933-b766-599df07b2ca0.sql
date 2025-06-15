
-- Ajouter la colonne installation_date à la table equipment_registry
ALTER TABLE equipment_registry 
ADD COLUMN IF NOT EXISTS installation_date timestamp with time zone DEFAULT now();
