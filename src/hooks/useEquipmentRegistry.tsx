
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type EquipmentRegistry = Tables<'equipment_registry'>;
type EquipmentRegistryInsert = TablesInsert<'equipment_registry'>;
type EquipmentRegistryUpdate = TablesUpdate<'equipment_registry'>;

export const useEquipmentRegistry = () => {
  return useQuery({
    queryKey: ['equipment-registry'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('equipment_registry')
        .select('*')
        .order('equipment_tag', { ascending: true });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateEquipmentRegistry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<EquipmentRegistryInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('equipment_registry')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-registry'] });
    },
  });
};

export const useUpdateEquipmentRegistry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: EquipmentRegistryUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('equipment_registry')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-registry'] });
    },
  });
};

export const useDeleteEquipmentRegistry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('equipment_registry')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-registry'] });
    },
  });
};
