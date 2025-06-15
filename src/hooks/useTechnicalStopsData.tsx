
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface TechnicalStop {
  id: string;
  stop_date: string;
  unit: string;
  works: TechnicalStopWork[];
}

export interface TechnicalStopWork {
  id: string;
  technical_stop_id: string;
  demandeur: string;
  service_realisation: string;
  responsable: string;
  duree_estimee: string;
  date_debut: string;
  delai: string;
  suivi_realisation: string;
  commentaire: string;
}

export const useTechnicalStopsData = () => {
  return useQuery({
    queryKey: ['technical-stops'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('technical_stops')
        .select(`
          *,
          works:technical_stop_works(*)
        `)
        .order('stop_date', { ascending: false });
      
      if (error) throw error;
      return data as TechnicalStop[];
    }
  });
};

export const useAddTechnicalStop = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (stop: { stop_date: string; unit: string }) => {
      const { data, error } = await supabase
        .from('technical_stops')
        .insert([stop])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-stops'] });
    }
  });
};

export const useAddTechnicalStopWork = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (work: Omit<TechnicalStopWork, 'id'>) => {
      const { data, error } = await supabase
        .from('technical_stop_works')
        .insert([work])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-stops'] });
    }
  });
};
