
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCreateEquipmentIncident, useUpdateEquipmentIncident } from '@/hooks/useEquipmentIncidents';
import { toast } from 'sonner';

const formSchema = z.object({
  equipment_type: z.string().min(1, 'Type d\'équipement requis'),
  equipment_tag: z.string().min(1, 'TAG d\'équipement requis'),
  location: z.string().min(1, 'Localisation requise'),
  incident_type: z.string().min(1, 'Type d\'incident requis'),
  planned_action: z.string().min(1, 'Action prévue requise'),
  responsible: z.string().min(1, 'Responsable requis'),
  completion_percentage: z.number().min(0).max(100),
  deadline: z.string().optional(),
  cause_analysis: z.boolean().optional(),
  status: z.string().optional()
});

const equipmentTypes = ['moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre'];
const locations = ['U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800'];
const incidentTypes = ['sans_arret', 'avec_arret'];

interface EquipmentIncidentFormProps {
  data?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function EquipmentIncidentForm({ data, onSuccess, onCancel }: EquipmentIncidentFormProps) {
  const createMutation = useCreateEquipmentIncident();
  const updateMutation = useUpdateEquipmentIncident();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipment_type: data?.equipment_type || '',
      equipment_tag: data?.equipment_tag || '',
      location: data?.location || '',
      incident_type: data?.incident_type || '',
      planned_action: data?.planned_action || '',
      responsible: data?.responsible || '',
      completion_percentage: data?.completion_percentage || 0,
      deadline: data?.deadline || '',
      cause_analysis: data?.cause_analysis || false,
      status: data?.status || 'pending'
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const submitData = {
        equipment_type: values.equipment_type,
        equipment_tag: values.equipment_tag,
        location: values.location,
        incident_type: values.incident_type,
        planned_action: values.planned_action,
        responsible: values.responsible,
        completion_percentage: values.completion_percentage,
        cause_analysis: values.cause_analysis,
        status: values.status,
        deadline: values.deadline || null
      };

      if (data?.id) {
        await updateMutation.mutateAsync({ id: data.id, ...submitData });
        toast.success('Incident mis à jour avec succès');
      } else {
        await createMutation.mutateAsync(submitData);
        toast.success('Incident créé avec succès');
      }
      onSuccess();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>{data?.id ? 'Modifier l\'incident' : 'Signaler un incident'}</DialogTitle>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
          </div>

          <div>
            <Label htmlFor="equipment_tag">TAG Équipement</Label>
            <Input {...form.register('equipment_tag')} placeholder="Ex: PO-001" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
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
          </div>

          <div>
            <Label htmlFor="incident_type">Type d'incident</Label>
            <Select value={form.watch('incident_type')} onValueChange={(value) => form.setValue('incident_type', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner le type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sans_arret">Sans arrêt</SelectItem>
                <SelectItem value="avec_arret">Avec arrêt</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="planned_action">Action prévue</Label>
          <Textarea
            {...form.register('planned_action')}
            placeholder="Décrire l'action à entreprendre..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="responsible">Responsable</Label>
            <Input {...form.register('responsible')} placeholder="Nom du responsable" />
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

        <div className="flex items-center space-x-2">
          <Checkbox
            id="cause_analysis"
            checked={form.watch('cause_analysis')}
            onCheckedChange={(checked) => form.setValue('cause_analysis', !!checked)}
          />
          <Label htmlFor="cause_analysis">Analyse des causes effectuée</Label>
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
