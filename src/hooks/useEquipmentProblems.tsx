
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type EquipmentProblem = Tables<'equipment_problems'>;
type EquipmentProblemInsert = TablesInsert<'equipment_problems'>;
type EquipmentProblemUpdate = TablesUpdate<'equipment_problems'>;

export const useEquipmentProblems = () => {
  return useQuery({
    queryKey: ['equipment-problems'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('equipment_problems')
        .select('*')
        .order('date_time', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateEquipmentProblem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<EquipmentProblemInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('equipment_problems')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-problems'] });
    },
  });
};

export const useUpdateEquipmentProblem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: EquipmentProblemUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('equipment_problems')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-problems'] });
    },
  });
};

export const useDeleteEquipmentProblem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('equipment_problems')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-problems'] });
    },
  });
};
