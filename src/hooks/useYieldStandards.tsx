
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type YieldStandard = Tables<'yield_standards'>;
type YieldStandardInsert = TablesInsert<'yield_standards'>;
type YieldStandardUpdate = TablesUpdate<'yield_standards'>;

export const useYieldStandards = () => {
  return useQuery({
    queryKey: ['yield-standards'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('yield_standards')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateYieldStandard = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: YieldStandardInsert) => {
      const { data: result, error } = await supabase
        .from('yield_standards')
        .insert([data])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['yield-standards'] });
    },
  });
};

export const useUpdateYieldStandard = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: YieldStandardUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('yield_standards')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['yield-standards'] });
    },
  });
};

export const useDeleteYieldStandard = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('yield_standards')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['yield-standards'] });
    },
  });
};
