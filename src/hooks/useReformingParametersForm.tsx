import { useState, useEffect } from 'react';
import { useCreateReformingParameters, useUpdateReformingParameters } from '@/hooks/useReformingParameters';
import { useReactorConfig } from '@/hooks/useReactorConfig';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';

interface UseReformingParametersFormProps {
  data?: Tables<'reforming_parameters'>;
  onSuccess?: () => void;
}

export function useReformingParametersForm({ data, onSuccess }: UseReformingParametersFormProps) {
  const [formData, setFormData] = useState({
    date_recorded: data?.date_recorded || new Date().toISOString().split('T')[0],
    charge_naphta: data?.charge_naphta?.toString() || '',
    density_naphta: data?.density_naphta?.toString() || '',
    wshv: data?.wshv?.toString() || '',
    debit_gr: data?.debit_gr?.toString() || '',
    h2_percentage: data?.h2_percentage?.toString() || '',
    h2_hc_ratio: data?.h2_hc_ratio?.toString() || '',
    chlore_ppm: data?.chlore_ppm?.toString() || '',
    injection_dcp: data?.injection_dcp?.toString() || '',
    injection_eau_ppm: data?.injection_eau_ppm?.toString() || '',
    octane_number: data?.octane_number?.toString() || '',
  });

  const { data: reactorConfig } = useReactorConfig();
  const createMutation = useCreateReformingParameters();
  const updateMutation = useUpdateReformingParameters();
  const { toast } = useToast();

  // Calcul automatique du WSHV
  useEffect(() => {
    if (formData.charge_naphta && reactorConfig) {
      const totalCatalyst = reactorConfig.reduce((sum, reactor) => sum + (reactor.catalyst_charge_kg || 0), 0);
      if (totalCatalyst > 0) {
        const wshv = parseFloat(formData.charge_naphta) / totalCatalyst;
        setFormData(prev => ({ ...prev, wshv: wshv.toFixed(4) }));
      }
    }
  }, [formData.charge_naphta, reactorConfig]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      date_recorded: formData.date_recorded,
      charge_naphta: formData.charge_naphta ? parseFloat(formData.charge_naphta) : null,
      density_naphta: formData.density_naphta ? parseFloat(formData.density_naphta) : null,
      wshv: formData.wshv ? parseFloat(formData.wshv) : null,
      debit_gr: formData.debit_gr ? parseFloat(formData.debit_gr) : null,
      h2_percentage: formData.h2_percentage ? parseFloat(formData.h2_percentage) : null,
      h2_hc_ratio: formData.h2_hc_ratio ? parseFloat(formData.h2_hc_ratio) : null,
      chlore_ppm: formData.chlore_ppm ? parseFloat(formData.chlore_ppm) : null,
      injection_dcp: formData.injection_dcp ? parseFloat(formData.injection_dcp) : null,
      injection_eau_ppm: formData.injection_eau_ppm ? parseFloat(formData.injection_eau_ppm) : null,
      octane_number: formData.octane_number ? parseFloat(formData.octane_number) : null,
    };

    try {
      if (data?.id) {
        await updateMutation.mutateAsync({ ...submitData, id: data.id });
        toast({
          title: "Succès",
          description: "Paramètres de reforming mis à jour",
        });
      } else {
        await createMutation.mutateAsync(submitData);
        toast({
          title: "Succès",
          description: "Paramètres de reforming créés",
        });
      }
      onSuccess?.();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la sauvegarde",
        variant: "destructive",
      });
    }
  };

  const totalCatalyst = reactorConfig?.reduce((sum, reactor) => sum + (reactor.catalyst_charge_kg || 0), 0) || 0;

  return {
    formData,
    setFormData,
    handleSubmit,
    totalCatalyst,
    isLoading: createMutation.isPending || updateMutation.isPending,
  };
}
