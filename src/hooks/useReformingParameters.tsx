
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type ReformingParameters = Tables<'reforming_parameters'>;
type ReformingParametersInsert = TablesInsert<'reforming_parameters'>;
type ReformingParametersUpdate = TablesUpdate<'reforming_parameters'>;

export const useReformingParameters = () => {
  return useQuery({
    queryKey: ['reforming-parameters'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reforming_parameters')
        .select('*')
        .order('date_recorded', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateReformingParameters = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<ReformingParametersInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('reforming_parameters')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reforming-parameters'] });
    },
  });
};

export const useUpdateReformingParameters = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: ReformingParametersUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('reforming_parameters')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reforming-parameters'] });
    },
  });
};

export const useDeleteReformingParameters = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('reforming_parameters')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reforming-parameters'] });
    },
  });
};
