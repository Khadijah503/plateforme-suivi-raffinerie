
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type ReactorConfig = Tables<'reactor_config'>;
type ReactorConfigInsert = TablesInsert<'reactor_config'>;
type ReactorConfigUpdate = TablesUpdate<'reactor_config'>;

export const useReactorConfig = () => {
  return useQuery({
    queryKey: ['reactor-config'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reactor_config')
        .select('*')
        .order('reactor_name', { ascending: true });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useUpdateReactorConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: ReactorConfigUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('reactor_config')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reactor-config'] });
    },
  });
};

export const useCreateReactorConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ReactorConfigInsert) => {
      const { data: result, error } = await supabase
        .from('reactor_config')
        .insert([data])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reactor-config'] });
    },
  });
};
