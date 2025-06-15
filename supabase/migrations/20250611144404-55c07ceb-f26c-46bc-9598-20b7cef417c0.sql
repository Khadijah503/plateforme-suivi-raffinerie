
-- Mise à jour de la table water_treatment_data pour supporter les nouvelles spécifications
-- Ajouter cond_level seulement si elle n'existe pas
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='water_treatment_data' AND column_name='cond_level') THEN
        ALTER TABLE water_treatment_data ADD COLUMN cond_level numeric;
    END IF;
END $$;

-- Ajouter equipment_tag seulement si elle n'existe pas
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='water_treatment_data' AND column_name='equipment_tag') THEN
        ALTER TABLE water_treatment_data ADD COLUMN equipment_tag text;
    END IF;
END $$;

-- Mise à jour des paramètres existants selon les nouvelles spécifications
UPDATE water_parameter_limits SET 
min_value = 8.1, max_value = 8.3 
WHERE parameter_name = 'ph_level' AND equipment_type = 'circulation';

-- Ajout des nouveaux paramètres pour eau de refroidissement (avec vérification d'existence)
INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'ta_level', 20, 40
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'ta_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'tac_level', 40, 70
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'tac_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'cond_level', NULL, 1500
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'cond_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'th_level', NULL, 0.2
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'th_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'sio2_level', NULL, 150
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'sio2_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'circulation', 'chlore_libre', NULL, 0.2
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'circulation' AND parameter_name = 'chlore_libre');

-- Ajout des paramètres pour les chaudières avec les nouveaux tags
INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'ph_level', 10.5, 12
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'ph_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'ta_level', 30, 60
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'ta_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'tac_level', 60, 120
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'tac_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'cond_level', NULL, 5000
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'cond_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'sio2_level', 20, 40
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'sio2_level');

INSERT INTO water_parameter_limits (equipment_type, parameter_name, min_value, max_value) 
SELECT 'chaudiere', 'phosphates', 30, 60
WHERE NOT EXISTS (SELECT 1 FROM water_parameter_limits WHERE equipment_type = 'chaudiere' AND parameter_name = 'phosphates');

-- Mise à jour de la table product_quality_data pour les nouvelles spécifications (avec vérification)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='tv_el') THEN
        ALTER TABLE product_quality_data ADD COLUMN tv_el numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='tv_reformat') THEN
        ALTER TABLE product_quality_data ADD COLUMN tv_reformat numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='reformat_10') THEN
        ALTER TABLE product_quality_data ADD COLUMN reformat_10 numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='flash_kero') THEN
        ALTER TABLE product_quality_data ADD COLUMN flash_kero numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='flash_got') THEN
        ALTER TABLE product_quality_data ADD COLUMN flash_got numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='ecoulement_rsv') THEN
        ALTER TABLE product_quality_data ADD COLUMN ecoulement_rsv numeric;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_quality_data' AND column_name='gasoil_disposition') THEN
        ALTER TABLE product_quality_data ADD COLUMN gasoil_disposition text;
    END IF;
END $$;

-- Création des nouvelles tables seulement si elles n'existent pas
CREATE TABLE IF NOT EXISTS commercial_monthly_specs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  month_year text NOT NULL,
  crude_type text NOT NULL,
  tv_reformat_min numeric,
  tv_reformat_max numeric,
  tv_el_min numeric,
  tv_el_max numeric,
  pt_90_got_min numeric,
  pt_90_got_max numeric,
  pt_trouble_got_min numeric,
  pt_trouble_got_max numeric,
  cetane_got_min numeric,
  cetane_got_max numeric,
  flash_got_min numeric,
  flash_got_max numeric,
  flash_kero_min numeric,
  flash_kero_max numeric,
  viscosity_rsv_min numeric,
  viscosity_rsv_max numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

CREATE TABLE IF NOT EXISTS production_yields (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  unit_name text NOT NULL,
  crude_type text,
  charge_th numeric,
  octane_number numeric,
  yield_butane numeric,
  yield_el numeric,
  yield_naphta numeric,
  yield_kero numeric,
  yield_got numeric,
  yield_gold numeric,
  yield_rsv numeric,
  yield_losses_fg numeric,
  yield_total numeric,
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

CREATE TABLE IF NOT EXISTS reforming_parameters (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  charge_naphta numeric,
  density_naphta numeric,
  wshv numeric,
  debit_gr numeric,
  h2_percentage numeric,
  h2_hc_ratio numeric,
  chlore_ppm numeric,
  injection_dcp numeric,
  injection_eau_ppm numeric,
  octane_number numeric,
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

CREATE TABLE IF NOT EXISTS reactor_config (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reactor_name text NOT NULL,
  catalyst_charge_kg numeric NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Insertion des réacteurs par défaut seulement s'ils n'existent pas
INSERT INTO reactor_config (reactor_name, catalyst_charge_kg) 
SELECT 'D204', 1537
WHERE NOT EXISTS (SELECT 1 FROM reactor_config WHERE reactor_name = 'D204');

INSERT INTO reactor_config (reactor_name, catalyst_charge_kg) 
SELECT 'D205', 1537
WHERE NOT EXISTS (SELECT 1 FROM reactor_config WHERE reactor_name = 'D205');

INSERT INTO reactor_config (reactor_name, catalyst_charge_kg) 
SELECT 'D206', 5466
WHERE NOT EXISTS (SELECT 1 FROM reactor_config WHERE reactor_name = 'D206');

CREATE TABLE IF NOT EXISTS fractionation_quality (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  kero_5_naphta_95 numeric,
  gasoil_5_kero_95 numeric,
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

-- Mise à jour de la table equipment_data pour supporter les nouvelles spécifications
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='equipment_data' AND column_name='equipment_tag') THEN
        ALTER TABLE equipment_data ADD COLUMN equipment_tag text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='equipment_data' AND column_name='availability_status') THEN
        ALTER TABLE equipment_data ADD COLUMN availability_status text DEFAULT 'available';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='equipment_data' AND column_name='location_unit') THEN
        ALTER TABLE equipment_data ADD COLUMN location_unit text;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS equipment_issues (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  time_recorded time NOT NULL,
  equipment_type text NOT NULL,
  equipment_tag text NOT NULL,
  location text NOT NULL,
  planned_action text,
  responsible_person text,
  completion_percentage integer DEFAULT 0,
  deadline date,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

CREATE TABLE IF NOT EXISTS equipment_incidents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  time_recorded time NOT NULL,
  equipment_type text NOT NULL,
  equipment_tag text NOT NULL,
  location text NOT NULL,
  incident_type text NOT NULL,
  unit_stopped text,
  planned_action text,
  responsible_person text,
  completion_percentage integer DEFAULT 0,
  deadline date,
  cause_analysis boolean DEFAULT false,
  analysis_date date,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

CREATE TABLE IF NOT EXISTS operational_instructions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  unit_name text NOT NULL,
  author_name text NOT NULL,
  author_function text NOT NULL,
  instructions text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bypassed_securities (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  time_recorded time NOT NULL,
  author_name text NOT NULL,
  author_function text NOT NULL,
  security_bypassed text NOT NULL,
  bypass_reason text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS regulation_loops (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  regulation_name text NOT NULL,
  unit_name text NOT NULL,
  status text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS technical_direction_actions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creation_date date NOT NULL,
  action_reason text NOT NULL,
  concerned_service text NOT NULL,
  responsible_person text NOT NULL,
  completion_percentage integer DEFAULT 0,
  deadline date,
  justification text,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

-- Mise à jour de shutdown_startup_events pour supporter les nouvelles spécifications
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='shutdown_startup_events' AND column_name='planned_works') THEN
        ALTER TABLE shutdown_startup_events ADD COLUMN planned_works boolean DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='shutdown_startup_events' AND column_name='observations') THEN
        ALTER TABLE shutdown_startup_events ADD COLUMN observations text;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS shutdown_planned_works (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shutdown_event_id uuid REFERENCES shutdown_startup_events(id),
  task_name text NOT NULL,
  service text NOT NULL,
  responsible_persons text NOT NULL,
  duration_hours numeric,
  start_date date,
  end_date date,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS general_works (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_recorded date NOT NULL,
  equipment_type text NOT NULL,
  equipment_tag text NOT NULL,
  location text NOT NULL,
  planned_action text,
  responsible_person text,
  completion_percentage integer DEFAULT 0,
  deadline date,
  status text DEFAULT 'pending',
  work_type text DEFAULT 'maintenance',
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid
);
