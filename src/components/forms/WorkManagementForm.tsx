
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddWorkEntry } from '@/hooks/useWorkManagementData';
import { useToast } from '@/hooks/use-toast';

const workManagementSchema = z.object({
  date: z.string().min(1, 'La date est requise'),
  status: z.enum(['pending', 'in_progress', 'completed', 'delayed']),
  location: z.string().min(1, 'Le lieu est requis'),
  equipment_type: z.string().min(1, 'Le type d\'équipement est requis'),
  comments: z.string().optional(),
  date_estimate: z.string().optional(),
  delay_days: z.string().optional(),
  equipment_list: z.string().min(1, 'La liste des équipements est requise'),
  responsible: z.string().min(1, 'Le responsable est requis'),
  planned_action: z.string().min(1, 'L\'action planifiée est requise'),
  realization_percentage: z.number().min(0).max(100).optional(),
  realization_delay: z.string().optional(),
  tag_equipment: z.string().min(1, 'Le tag de l\'équipement est requis')
});

type WorkManagementFormData = z.infer<typeof workManagementSchema>;

interface WorkManagementFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function WorkManagementForm({ onSuccess, initialData }: WorkManagementFormProps) {
  const { toast } = useToast();
  const addWorkEntry = useAddWorkEntry();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<WorkManagementFormData>({
    resolver: zodResolver(workManagementSchema),
    defaultValues: initialData ? {
      date: initialData.date,
      status: initialData.status,
      location: initialData.location,
      equipment_type: initialData.equipment_type,
      comments: initialData.comments || '',
      date_estimate: initialData.date_estimate || '',
      delay_days: initialData.delay_days || '',
      equipment_list: initialData.equipment_list,
      responsible: initialData.responsible,
      planned_action: initialData.planned_action,
      realization_percentage: initialData.realization_percentage || 0,
      realization_delay: initialData.realization_delay || '',
      tag_equipment: initialData.tag_equipment
    } : {
      date: new Date().toISOString().split('T')[0],
      status: 'pending' as const,
      comments: '',
      date_estimate: '',
      delay_days: '',
      realization_percentage: 0,
      realization_delay: ''
    }
  });

  const onSubmit = async (data: WorkManagementFormData) => {
    try {
      // Map form data to match the WorkEntry interface
      const workEntryData = {
        date: data.date,
        equipment_type: data.equipment_type,
        equipment_list: data.equipment_list || '',
        tag_equipment: data.tag_equipment,
        location: data.location || '',
        planned_action: data.planned_action,
        responsible: data.responsible,
        realization_percentage: data.realization_percentage || 0,
        delay_days: data.delay_days || '',
        date_estimate: data.date_estimate || '',
        realization_delay: data.realization_delay || '',
        comments: data.comments || '',
        status: data.status
      };
      
      await addWorkEntry.mutateAsync(workEntryData);
      toast({
        title: 'Succès',
        description: 'Travail ajouté avec succès'
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de l\'ajout du travail',
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            {...register('date')}
          />
          {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="status">Statut</Label>
          <Select 
            value={watch('status')} 
            onValueChange={(value) => setValue('status', value as 'pending' | 'in_progress' | 'completed' | 'delayed')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="in_progress">En cours</SelectItem>
              <SelectItem value="completed">Complété</SelectItem>
              <SelectItem value="delayed">Retardé</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="location">Lieu</Label>
          <Input
            id="location"
            {...register('location')}
            placeholder="Ex: U-400"
          />
          {errors.location && <p className="text-red-500 text-sm">{errors.location.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="equipment_type">Type d'équipement</Label>
          <Input
            id="equipment_type"
            {...register('equipment_type')}
            placeholder="Ex: Pompe, Échangeur"
          />
          {errors.equipment_type && <p className="text-red-500 text-sm">{errors.equipment_type.message}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="equipment_list">Liste des équipements</Label>
        <Input
          id="equipment_list"
          {...register('equipment_list')}
          placeholder="Ex: P-101, E-102"
        />
        {errors.equipment_list && <p className="text-red-500 text-sm">{errors.equipment_list.message}</p>}
      </div>

      <div>
        <Label htmlFor="tag_equipment">Tag de l'équipement</Label>
        <Input
          id="tag_equipment"
          {...register('tag_equipment')}
          placeholder="Ex: P-101"
        />
        {errors.tag_equipment && <p className="text-red-500 text-sm">{errors.tag_equipment.message}</p>}
      </div>

      <div>
        <Label htmlFor="planned_action">Action planifiée</Label>
        <Textarea
          id="planned_action"
          {...register('planned_action')}
          placeholder="Décrivez l'action planifiée"
        />
        {errors.planned_action && <p className="text-red-500 text-sm">{errors.planned_action.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="responsible">Responsable</Label>
          <Input
            id="responsible"
            {...register('responsible')}
            placeholder="Nom du responsable"
          />
          {errors.responsible && <p className="text-red-500 text-sm">{errors.responsible.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="realization_percentage">Pourcentage de réalisation</Label>
          <Input
            id="realization_percentage"
            type="number"
            min="0"
            max="100"
            {...register('realization_percentage', { valueAsNumber: true })}
            placeholder="0-100"
          />
          {errors.realization_percentage && <p className="text-red-500 text-sm">{errors.realization_percentage.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="date_estimate">Date estimée (optionnel)</Label>
          <Input
            id="date_estimate"
            type="date"
            {...register('date_estimate')}
          />
        </div>
        
        <div>
          <Label htmlFor="delay_days">Jours de retard (optionnel)</Label>
          <Input
            id="delay_days"
            {...register('delay_days')}
            placeholder="Ex: 3"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="realization_delay">Retard de réalisation (optionnel)</Label>
        <Input
          id="realization_delay"
          {...register('realization_delay')}
          placeholder="Retard de réalisation"
        />
      </div>

      <div>
        <Label htmlFor="comments">Commentaires (optionnel)</Label>
        <Textarea
          id="comments"
          {...register('comments')}
          placeholder="Commentaires additionnels"
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
