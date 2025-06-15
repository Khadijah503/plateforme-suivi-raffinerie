
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useDashboardData = () => {
  return useQuery({
    queryKey: ['dashboard-data'],
    queryFn: async () => {
      // Récupérer les données des équipements
      const { data: equipmentData, error: equipmentError } = await supabase
        .from('equipment_registry')
        .select('*');
      
      if (equipmentError) throw equipmentError;

      // Récupérer les données de qualité des produits
      const { data: qualityData, error: qualityError } = await supabase
        .from('product_quality_data')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (qualityError) throw qualityError;

      // Récupérer les données de traitement de l'eau
      const { data: waterData, error: waterError } = await supabase
        .from('water_treatment_data')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (waterError) throw waterError;

      // Calculer les métriques
      const totalEquipment = equipmentData?.length || 0;
      const availableEquipment = equipmentData?.filter(eq => eq.is_available).length || 0;
      const unavailableEquipment = totalEquipment - availableEquipment;

      return {
        equipment: equipmentData || [],
        quality: qualityData || [],
        water: waterData || [],
        metrics: {
          totalEquipment,
          availableEquipment,
          unavailableEquipment,
          operationalRate: totalEquipment > 0 ? ((availableEquipment / totalEquipment) * 100).toFixed(1) : '0'
        }
      };
    },
  });
};
