
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type EquipmentWork = Tables<'equipment_works'>;
type EquipmentWorkInsert = TablesInsert<'equipment_works'>;
type EquipmentWorkUpdate = TablesUpdate<'equipment_works'>;

export const useEquipmentWorks = () => {
  return useQuery({
    queryKey: ['equipment-works'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('equipment_works')
        .select('*')
        .order('date_planned', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateEquipmentWork = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<EquipmentWorkInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('equipment_works')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-works'] });
    },
  });
};

export const useUpdateEquipmentWork = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: EquipmentWorkUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('equipment_works')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-works'] });
    },
  });
};

export const useDeleteEquipmentWork = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('equipment_works')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-works'] });
    },
  });
};
