
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useUpdateEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { toast } from 'sonner';
import { format } from 'date-fns';

const formSchema = z.object({
  availability_status: z.boolean(),
  reason: z.string().min(1, 'Motif requis'),
  changed_at: z.string().optional()
});

interface EquipmentStatusChangeFormProps {
  equipmentTag: string;
  currentStatus: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

export function EquipmentStatusChangeForm({ 
  equipmentTag, 
  currentStatus, 
  onSuccess, 
  onCancel 
}: EquipmentStatusChangeFormProps) {
  const updateAvailabilityMutation = useUpdateEquipmentAvailability();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      availability_status: !currentStatus, // Inverse du statut actuel
      reason: '',
      changed_at: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const submitData = {
        equipment_tag: equipmentTag,
        availability_status: values.availability_status,
        reason: values.reason,
        changed_at: values.changed_at ? new Date(values.changed_at).toISOString() : new Date().toISOString()
      };

      await updateAvailabilityMutation.mutateAsync(submitData);
      
      const action = values.availability_status ? 'remis en service' : 'mis hors service';
      toast.success(`Équipement ${action} avec succès`);
      onSuccess();
    } catch (error) {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const newStatus = !currentStatus;

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>
          {newStatus ? 'Remettre en service' : 'Mettre hors service'} - {equipmentTag}
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="changed_at">Date et heure du changement</Label>
          <Input 
            {...form.register('changed_at')} 
            type="datetime-local"
            placeholder="Laisser vide pour maintenant"
          />
          <p className="text-sm text-gray-500 mt-1">
            Laisser vide pour utiliser la date et heure actuelles
          </p>
        </div>

        <div>
          <Label htmlFor="reason">Motif du changement</Label>
          <Textarea 
            {...form.register('reason')} 
            placeholder={`Indiquer la raison de la ${newStatus ? 'remise en service' : 'mise hors service'}`}
            rows={3}
          />
          {form.formState.errors.reason && (
            <p className="text-red-500 text-sm">{form.formState.errors.reason.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            disabled={updateAvailabilityMutation.isPending}
            variant={newStatus ? "default" : "destructive"}
          >
            {newStatus ? 'Remettre en service' : 'Mettre hors service'}
          </Button>
        </div>
      </form>
    </div>
  );
}
