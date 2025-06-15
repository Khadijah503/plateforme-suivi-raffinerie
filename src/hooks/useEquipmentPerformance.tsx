
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useEquipmentPerformance = () => {
  return useQuery({
    queryKey: ['equipment-performance'],
    queryFn: async () => {
      // Pour l'instant, on utilise les données d'availability pour calculer les performances
      const { data, error } = await supabase
        .from('equipment_availability_log')
        .select('*')
        .order('changed_at', { ascending: false });
      
      if (error) {
        console.log('Equipment performance calculation from availability logs');
        return [];
      }
      return data || [];
    },
  });
};

export const useEquipmentEvents = () => {
  return useQuery({
    queryKey: ['equipment-events'],
    queryFn: async () => {
      // Utiliser les logs de disponibilité comme événements
      const { data, error } = await supabase
        .from('equipment_availability_log')
        .select('*')
        .order('changed_at', { ascending: false });
      
      if (error) {
        console.log('Equipment events from availability logs');
        return [];
      }
      return data || [];
    },
  });
};
