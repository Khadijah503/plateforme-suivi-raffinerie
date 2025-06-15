import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SecurityEntry {
  id: string;
  date: string;
  time: string;
  author: string;
  function_role: string;
  securities: string;
  reason: string;
  status: 'active' | 'expired';
}

export interface RegulationEntry {
  id: string;
  date: string;
  regulation: string;
  unit: string;
  status: 'compliant' | 'non_compliant';
}

export const useSecurityBypassesData = () => {
  return useQuery({
    queryKey: ['security-bypasses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('security_bypasses')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as SecurityEntry[];
    }
  });
};

export const useRegulationLoopsData = () => {
  return useQuery({
    queryKey: ['regulation-loops'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('regulation_loops')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as RegulationEntry[];
    }
  });
};

export const useSecurityRegulationsData = () => {
  const securityBypassesQuery = useSecurityBypassesData();
  const regulationLoopsQuery = useRegulationLoopsData();

  return {
    securityBypassesData: securityBypassesQuery.data,
    regulationLoopsData: regulationLoopsQuery.data,
    isLoading: securityBypassesQuery.isLoading || regulationLoopsQuery.isLoading,
    error: securityBypassesQuery.error || regulationLoopsQuery.error
  };
};

export const useAddSecurityBypass = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (entry: Omit<SecurityEntry, 'id'>) => {
      const { data, error } = await supabase
        .from('security_bypasses')
        .insert([entry])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['security-bypasses'] });
    }
  });
};

export const useAddRegulationLoop = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (entry: Omit<RegulationEntry, 'id'>) => {
      const { data, error } = await supabase
        .from('regulation_loops')
        .insert([entry])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regulation-loops'] });
    }
  });
};

// ajout de la mutation d'update pour la boucle de régulation
export const useUpdateRegulationLoop = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...entry }: { id: string } & Partial<RegulationEntry> & { created_by?: string }) => {
      const { data, error } = await supabase
        .from('regulation_loops')
        .update(entry)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regulation-loops'] });
    }
  });
};
