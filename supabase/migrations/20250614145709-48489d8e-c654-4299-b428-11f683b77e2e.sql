
-- Supprimer toutes les normes commerciales existantes
DELETE FROM commercial_standards;

-- Ajouter des données de rendement typiques
INSERT INTO yield_tracking (date_recorded, unit_name, crude_processed_th, crude_processed_tj, butane_yield, el_yield, naphta_yield, kero_yield, got_yield, rsv_yield, total_yield, non_conformities, color_code) VALUES
('2024-01-15', 'Unité de Distillation', 120.5, 2892, 3.2, 8.5, 12.3, 18.7, 35.2, 22.1, 100.0, 0, 'Vert'),
('2024-01-16', 'Unité de Distillation', 118.2, 2837, 3.1, 8.7, 12.1, 18.9, 34.8, 22.4, 100.0, 1, 'Orange'),
('2024-01-17', 'Unité de Distillation', 122.8, 2947, 3.3, 8.3, 12.5, 18.5, 35.6, 21.8, 100.0, 0, 'Vert'),
('2024-01-18', 'Unité de Distillation', 119.7, 2873, 3.2, 8.6, 12.2, 18.8, 35.0, 22.2, 100.0, 0, 'Vert'),
('2024-01-19', 'Unité de Distillation', 121.3, 2911, 3.4, 8.4, 12.4, 18.6, 35.4, 21.8, 100.0, 2, 'Rouge'),
('2024-01-20', 'Unité de Distillation', 117.9, 2830, 3.1, 8.8, 11.9, 19.1, 34.7, 22.4, 100.0, 0, 'Vert'),
('2024-01-21', 'Unité de Distillation', 123.4, 2962, 3.3, 8.2, 12.6, 18.4, 35.8, 21.7, 100.0, 0, 'Vert'),
('2024-01-22', 'Unité de Distillation', 120.0, 2880, 3.2, 8.5, 12.3, 18.7, 35.1, 22.2, 100.0, 1, 'Orange');

-- Créer de nouvelles normes commerciales correctes avec la structure parameters
INSERT INTO commercial_standards (product_name, parameter_name, parameters, valid_from, valid_to) VALUES

-- Norme pour Butane
('Butane', 'Norme Butane Commercial', 
'{"95_evaporation_butane": {"min": null, "max": 2, "unit": "°C"}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour Essence Légère
('Essence Légère', 'Norme Essence Légère', 
'{"tv_el": {"min": null, "max": 650, "unit": "ppm"}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour Naphta
('Naphta', 'Norme Naphta Commercial', 
'{"point_initial_naphta": {"min": 70, "max": 100, "unit": "°C"}, "point_final_naphta": {"min": 150, "max": 180, "unit": "°C"}, "tv_reformat": {"min": null, "max": 650, "unit": "ppm"}, "10_reformat": {"min": null, "max": 70, "unit": "°C"}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour Kérosène
('Kérosène', 'Norme Kérosène Commercial', 
'{"flash_kero": {"min": 38, "max": null, "unit": "°C"}, "cristallisation": {"min": null, "max": -47, "unit": "°C"}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour GOT (Gasoil Total)
('GOT', 'Norme GOT Commercial', 
'{"90_got": {"min": null, "max": 380, "unit": "°C"}, "flash_got": {"min": 85, "max": null, "unit": "°C"}, "cetane": {"min": 47, "max": null, "unit": ""}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour RSV
('RSV', 'Norme RSV Commercial', 
'{"viscosité": {"min": 350, "max": 380, "unit": "cSt"}, "ecoulement_rsv": {"min": null, "max": 30, "unit": "°C"}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour Gasoil
('Gasoil', 'Norme Gasoil Commercial', 
'{"densité": {"min": 0.820, "max": 0.845, "unit": "kg/m³"}, "soufre": {"min": null, "max": 10, "unit": "ppm"}, "cetane": {"min": 51, "max": null, "unit": ""}}', 
'2024-01-01', '2024-12-31'),

-- Norme pour Fuel
('Fuel', 'Norme Fuel Commercial', 
'{"viscosité": {"min": 180, "max": 380, "unit": "cSt"}, "soufre": {"min": null, "max": 3500, "unit": "ppm"}}', 
'2024-01-01', '2024-12-31');
