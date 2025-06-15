
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAddTechnicalStop } from '@/hooks/useTechnicalStopsData';
import { useToast } from '@/hooks/use-toast';

const technicalStopSchema = z.object({
  stop_date: z.string().min(1, 'La date d\'arrêt est requise'),
  unit: z.string().min(1, 'L\'unité est requise')
});

type TechnicalStopFormData = z.infer<typeof technicalStopSchema>;

interface TechnicalStopFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function TechnicalStopForm({ onSuccess, initialData }: TechnicalStopFormProps) {
  const { toast } = useToast();
  const addTechnicalStop = useAddTechnicalStop();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TechnicalStopFormData>({
    resolver: zodResolver(technicalStopSchema),
    defaultValues: initialData ? {
      stop_date: initialData.stop_date,
      unit: initialData.unit
    } : {
      stop_date: new Date().toISOString().split('T')[0]
    }
  });

  const onSubmit = async (data: TechnicalStopFormData) => {
    try {
      // Ensure all required fields are present
      const completeData = {
        stop_date: data.stop_date,
        unit: data.unit
      };
      
      await addTechnicalStop.mutateAsync(completeData);
      toast({
        title: 'Succès',
        description: 'Arrêt technique ajouté avec succès'
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de l\'ajout de l\'arrêt technique',
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="stop_date">Date d'arrêt</Label>
        <Input
          id="stop_date"
          type="date"
          {...register('stop_date')}
        />
        {errors.stop_date && <p className="text-red-500 text-sm">{errors.stop_date.message}</p>}
      </div>

      <div>
        <Label htmlFor="unit">Unité</Label>
        <Input
          id="unit"
          {...register('unit')}
          placeholder="Ex: Distillation, Reforming..."
        />
        {errors.unit && <p className="text-red-500 text-sm">{errors.unit.message}</p>}
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
