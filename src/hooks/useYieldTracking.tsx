
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type YieldTracking = Tables<'yield_tracking'>;
type YieldTrackingInsert = TablesInsert<'yield_tracking'>;
type YieldTrackingUpdate = TablesUpdate<'yield_tracking'>;

export const useYieldTracking = () => {
  return useQuery({
    queryKey: ['yield-tracking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('yield_tracking')
        .select('*')
        .order('date_recorded', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateYieldTracking = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<YieldTrackingInsert, 'created_by'>) => {
      const { data: result, error } = await supabase
        .from('yield_tracking')
        .insert([{ ...data, created_by: (await supabase.auth.getUser()).data.user?.id }])
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['yield-tracking'] });
    },
  });
};

export const useUpdateYieldTracking = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: YieldTrackingUpdate & { id: string }) => {
      const { data: result, error } = await supabase
        .from('yield_tracking')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['yield-tracking'] });
    },
  });
};
