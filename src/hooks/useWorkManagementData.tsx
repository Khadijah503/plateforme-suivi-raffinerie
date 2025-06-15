
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface WorkEntry {
  id: string;
  date: string;
  equipment_type: string;
  equipment_list: string;
  tag_equipment: string;
  location: string;
  planned_action: string;
  responsible: string;
  realization_percentage: number;
  delay_days: string;
  date_estimate: string;
  realization_delay: string;
  comments: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
}

export interface ActionEntry {
  id: string;
  creation_date: string;
  reason: string;
}

export const useWorkManagementData = () => {
  return useQuery({
    queryKey: ['work-management'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('work_management_entries')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as WorkEntry[];
    }
  });
};

export const useTechnicalDirectionActions = () => {
  return useQuery({
    queryKey: ['technical-direction-actions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('technical_direction_actions')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as ActionEntry[];
    }
  });
};

export const useAddWorkEntry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (entry: Omit<WorkEntry, 'id'>) => {
      const { data, error } = await supabase
        .from('work_management_entries')
        .insert([entry])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-management'] });
    }
  });
};

export const useAddActionEntry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (entry: Omit<ActionEntry, 'id'>) => {
      const { data, error } = await supabase
        .from('technical_direction_actions')
        .insert([entry])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-direction-actions'] });
    }
  });
};
