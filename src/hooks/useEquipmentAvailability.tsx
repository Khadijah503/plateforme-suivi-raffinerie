import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert } from '@/integrations/supabase/types';

type EquipmentAvailabilityLog = Tables<'equipment_availability_log'>;
type EquipmentAvailabilityLogInsert = TablesInsert<'equipment_availability_log'>;

export const useEquipmentAvailability = () => {
  return useQuery({
    queryKey: ['equipment-availability'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('equipment_availability_log')
        .select('*')
        .order('changed_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCurrentAvailabilityStatus = () => {
  return useQuery({
    queryKey: ['current-availability-status'],
    queryFn: async () => {
      // Get latest status for each equipment
      const { data, error } = await supabase
        .from('equipment_availability_log')
        .select('equipment_tag, availability_status, changed_at')
        .order('changed_at', { ascending: false });
      
      if (error) throw error;
      
      // Group by equipment_tag and keep only the latest entry
      const latestStatus = data?.reduce((acc, log) => {
        if (!acc[log.equipment_tag] || new Date(log.changed_at) > new Date(acc[log.equipment_tag].changed_at)) {
          acc[log.equipment_tag] = log;
        }
        return acc;
      }, {} as Record<string, typeof data[0]>);
      
      return Object.values(latestStatus || {});
    },
  });
};

export const useUpdateEquipmentAvailability = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<EquipmentAvailabilityLogInsert, 'changed_by'>) => {
      const { data: result, error } = await supabase
        .from('equipment_availability_log')
        .insert([{ ...data, changed_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-availability'] });
      queryClient.invalidateQueries({ queryKey: ['current-availability-status'] });
    },
  });
};
