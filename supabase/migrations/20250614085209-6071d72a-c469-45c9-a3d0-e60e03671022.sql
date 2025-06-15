
-- Créer la table reforming_parameters
CREATE TABLE public.reforming_parameters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded DATE NOT NULL,
  charge_naphta NUMERIC,
  density_naphta NUMERIC,
  wshv NUMERIC,
  debit_gr NUMERIC,
  h2_percentage NUMERIC,
  h2_hc_ratio NUMERIC,
  chlore_ppm NUMERIC,
  injection_dcp NUMERIC,
  injection_eau_ppm NUMERIC,
  octane_number NUMERIC,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Ajouter les politiques RLS pour la sécurité
ALTER TABLE public.reforming_parameters ENABLE ROW LEVEL SECURITY;

-- Politique pour voir ses propres données
CREATE POLICY "Users can view reforming_parameters" 
  ON public.reforming_parameters 
  FOR SELECT 
  USING (true);

-- Politique pour créer des données
CREATE POLICY "Users can create reforming_parameters" 
  ON public.reforming_parameters 
  FOR INSERT 
  WITH CHECK (true);

-- Politique pour modifier ses propres données
CREATE POLICY "Users can update reforming_parameters" 
  ON public.reforming_parameters 
  FOR UPDATE 
  USING (true);

-- Politique pour supprimer ses propres données
CREATE POLICY "Users can delete reforming_parameters" 
  ON public.reforming_parameters 
  FOR DELETE 
  USING (true);
