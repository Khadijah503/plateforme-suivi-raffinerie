
-- Ajouter les nouveaux champs manquants à la table product_quality_data
ALTER TABLE public.product_quality_data 
ADD COLUMN IF NOT EXISTS couleur text,
ADD COLUMN IF NOT EXISTS tv_el numeric,
ADD COLUMN IF NOT EXISTS tv_reformat numeric,
ADD COLUMN IF NOT EXISTS reformat_10 numeric,
ADD COLUMN IF NOT EXISTS flash_kero numeric,
ADD COLUMN IF NOT EXISTS flash_got numeric,
ADD COLUMN IF NOT EXISTS ecoulement_rsv numeric,
ADD COLUMN IF NOT EXISTS pt_90_got numeric,
ADD COLUMN IF NOT EXISTS pt_trouble_got numeric,
ADD COLUMN IF NOT EXISTS flash_kero_min numeric,
ADD COLUMN IF NOT EXISTS cristallisation_kero numeric,
ADD COLUMN IF NOT EXISTS viscosity_rsv numeric,
ADD COLUMN IF NOT EXISTS yield_percentage numeric,
ADD COLUMN IF NOT EXISTS non_conformity_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS recommendations text,
ADD COLUMN IF NOT EXISTS period_start date,
ADD COLUMN IF NOT EXISTS period_end date,
ADD COLUMN IF NOT EXISTS unit_type text,
ADD COLUMN IF NOT EXISTS charge_nature text,
ADD COLUMN IF NOT EXISTS charge_tonnage_per_hour numeric,
ADD COLUMN IF NOT EXISTS octane_number_target numeric,
ADD COLUMN IF NOT EXISTS color_code text;

-- Créer une table pour les consignes qualité mensuelles
CREATE TABLE IF NOT EXISTS public.monthly_quality_targets (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  month_year date NOT NULL,
  product_type text NOT NULL,
  parameter_name text NOT NULL,
  min_value numeric,
  max_value numeric,
  target_value numeric,
  unit text,
  is_modifiable boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Créer une table pour les paramètres de reforming
CREATE TABLE IF NOT EXISTS public.reforming_daily_parameters (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  charge_naphta_th numeric,
  density_naphta numeric,
  wshv_calculated numeric,
  debit_gr_th numeric,
  h2_percentage numeric,
  h2_hc_ratio numeric,
  chlore_ppm numeric,
  injection_dcp_lh numeric,
  injection_eau_ppm numeric,
  octane_number numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Créer une table pour le suivi des rendements
CREATE TABLE IF NOT EXISTS public.yield_tracking (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  unit_name text NOT NULL,
  crude_processed_th numeric,
  crude_processed_tj numeric,
  butane_yield numeric,
  el_yield numeric,
  naphta_yield numeric,
  kero_yield numeric,
  got_yield numeric,
  rsv_yield numeric,
  total_yield numeric,
  color_code text,
  non_conformities integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_monthly_quality_targets_month ON public.monthly_quality_targets(month_year);
CREATE INDEX IF NOT EXISTS idx_reforming_daily_parameters_date ON public.reforming_daily_parameters(date_recorded);
CREATE INDEX IF NOT EXISTS idx_yield_tracking_date ON public.yield_tracking(date_recorded);

-- Politiques RLS pour les nouvelles tables
ALTER TABLE public.monthly_quality_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reforming_daily_parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yield_tracking ENABLE ROW LEVEL SECURITY;

-- Politiques pour monthly_quality_targets
CREATE POLICY "Users can view monthly quality targets" ON public.monthly_quality_targets FOR SELECT USING (true);
CREATE POLICY "Operators can insert monthly quality targets" ON public.monthly_quality_targets FOR INSERT WITH CHECK (true);
CREATE POLICY "Operators can update monthly quality targets" ON public.monthly_quality_targets FOR UPDATE USING (true);

-- Politiques pour reforming_daily_parameters
CREATE POLICY "Users can view reforming parameters" ON public.reforming_daily_parameters FOR SELECT USING (true);
CREATE POLICY "Operators can insert reforming parameters" ON public.reforming_daily_parameters FOR INSERT WITH CHECK (true);
CREATE POLICY "Operators can update reforming parameters" ON public.reforming_daily_parameters FOR UPDATE USING (true);

-- Politiques pour yield_tracking
CREATE POLICY "Users can view yield tracking" ON public.yield_tracking FOR SELECT USING (true);
CREATE POLICY "Operators can insert yield tracking" ON public.yield_tracking FOR INSERT WITH CHECK (true);
CREATE POLICY "Operators can update yield tracking" ON public.yield_tracking FOR UPDATE USING (true);
