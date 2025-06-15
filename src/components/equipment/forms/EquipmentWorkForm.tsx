
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCreateEquipmentWork, useUpdateEquipmentWork } from '@/hooks/useEquipmentWorks';
import { toast } from 'sonner';

const formSchema = z.object({
  date_planned: z.string().min(1, 'Date planifiée requise'),
  equipment_type: z.string().min(1, 'Type d\'équipement requis'),
  equipment_tag: z.string().min(1, 'TAG d\'équipement requis'),
  location: z.string().min(1, 'Localisation requise'),
  planned_action: z.string().min(1, 'Action prévue requise'),
  responsible: z.string().min(1, 'Responsable requis'),
  completion_percentage: z.number().min(0).max(100),
  deadline: z.string().optional(),
  status: z.string().optional()
});

const equipmentTypes = ['moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre'];
const locations = ['U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800'];

interface EquipmentWorkFormProps {
  data?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function EquipmentWorkForm({ data, onSuccess, onCancel }: EquipmentWorkFormProps) {
  const createMutation = useCreateEquipmentWork();
  const updateMutation = useUpdateEquipmentWork();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date_planned: data?.date_planned || '',
      equipment_type: data?.equipment_type || '',
      equipment_tag: data?.equipment_tag || '',
      location: data?.location || '',
      planned_action: data?.planned_action || '',
      responsible: data?.responsible || '',
      completion_percentage: data?.completion_percentage || 0,
      deadline: data?.deadline || '',
      status: data?.status || 'pending'
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const submitData = {
        date_planned: values.date_planned,
        equipment_type: values.equipment_type,
        equipment_tag: values.equipment_tag,
        location: values.location,
        planned_action: values.planned_action,
        responsible: values.responsible,
        completion_percentage: values.completion_percentage,
        status: values.status,
        deadline: values.deadline || null
      };

      if (data?.id) {
        await updateMutation.mutateAsync({ id: data.id, ...submitData });
        toast.success('Travaux mis à jour avec succès');
      } else {
        await createMutation.mutateAsync(submitData);
        toast.success('Travaux créés avec succès');
      }
      onSuccess();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>{data?.id ? 'Modifier les travaux' : 'Planifier des travaux'}</DialogTitle>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="date_planned">Date planifiée</Label>
          <Input type="date" {...form.register('date_planned')} />
          {form.formState.errors.date_planned && (
            <p className="text-red-500 text-sm">{form.formState.errors.date_planned.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="equipment_type">Type d'équipement</Label>
            <Select value={form.watch('equipment_type')} onValueChange={(value) => form.setValue('equipment_type', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un type" />
              </SelectTrigger>
              <SelectContent>
                {equipmentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.equipment_type && (
              <p className="text-red-500 text-sm">{form.formState.errors.equipment_type.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="equipment_tag">TAG Équipement</Label>
            <Input {...form.register('equipment_tag')} placeholder="Ex: PO-001" />
            {form.formState.errors.equipment_tag && (
              <p className="text-red-500 text-sm">{form.formState.errors.equipment_tag.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="location">Localisation</Label>
          <Select value={form.watch('location')} onValueChange={(value) => form.setValue('location', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner une unité" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((location) => (
                <SelectItem key={location} value={location}>
                  {location}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.location && (
            <p className="text-red-500 text-sm">{form.formState.errors.location.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="planned_action">Action prévue</Label>
          <Textarea
            {...form.register('planned_action')}
            placeholder="Décrire les travaux à effectuer..."
            rows={3}
          />
          {form.formState.errors.planned_action && (
            <p className="text-red-500 text-sm">{form.formState.errors.planned_action.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="responsible">Responsable</Label>
            <Input {...form.register('responsible')} placeholder="Nom du responsable" />
            {form.formState.errors.responsible && (
              <p className="text-red-500 text-sm">{form.formState.errors.responsible.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="completion_percentage">Réalisation (%)</Label>
            <Input
              type="number"
              min="0"
              max="100"
              {...form.register('completion_percentage', { valueAsNumber: true })}
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="deadline">Délai</Label>
            <Input type="date" {...form.register('deadline')} />
          </div>

          <div>
            <Label htmlFor="status">Statut</Label>
            <Select value={form.watch('status')} onValueChange={(value) => form.setValue('status', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="in_progress">En cours</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
                <SelectItem value="cancelled">Annulé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            {data?.id ? 'Mettre à jour' : 'Créer'}
          </Button>
        </div>
      </form>
    </div>
  );
}
