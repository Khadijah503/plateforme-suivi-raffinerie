
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type EquipmentIncident = Tables<'equipment_incidents'>;
type EquipmentIncidentInsert = TablesInsert<'equipment_incidents'>;
type EquipmentIncidentUpdate = TablesUpdate<'equipment_incidents'>;

export const useEquipmentIncidents = () => {
  return useQuery({
    queryKey: ['equipment-incidents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('equipment_incidents')
        .select('*')
        .order('date_time', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateEquipmentIncident = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<EquipmentIncidentInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('equipment_incidents')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-incidents'] });
    },
  });
};

export const useUpdateEquipmentIncident = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: EquipmentIncidentUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('equipment_incidents')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-incidents'] });
    },
  });
};

export const useDeleteEquipmentIncident = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('equipment_incidents')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-incidents'] });
    },
  });
};
