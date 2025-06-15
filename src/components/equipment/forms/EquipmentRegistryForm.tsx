
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCreateEquipmentRegistry, useUpdateEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { toast } from 'sonner';

const formSchema = z.object({
  equipment_tag: z.string().optional(),
  equipment_name: z.string().min(1, 'Nom d\'équipement requis'),
  equipment_type: z.string().min(1, 'Type d\'équipement requis'),
  custom_equipment_type: z.string().optional(),
  location: z.string().min(1, 'Localisation requise'),
  is_available: z.boolean().optional(),
  installation_date: z.date().optional()
});

const equipmentTypes = ['moteur', 'pompe', 'compresseur', 'vanne', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine', 'autre'];
const locations = ['U170', 'U100', 'U140', 'U200', 'U300', 'U400', 'U500', 'U800'];

interface EquipmentRegistryFormProps {
  data?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function EquipmentRegistryForm({ data, onSuccess, onCancel }: EquipmentRegistryFormProps) {
  const createMutation = useCreateEquipmentRegistry();
  const updateMutation = useUpdateEquipmentRegistry();

  const isCustomType = data?.equipment_type && !equipmentTypes.slice(0, -1).includes(data.equipment_type);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipment_tag: data?.equipment_tag || '',
      equipment_name: data?.equipment_name || '',
      equipment_type: isCustomType ? 'autre' : (data?.equipment_type || ''),
      custom_equipment_type: isCustomType ? data?.equipment_type : '',
      location: data?.location || '',
      is_available: data?.is_available !== undefined ? data.is_available : true,
      installation_date: data?.installation_date ? new Date(data.installation_date) : new Date()
    }
  });

  const watchedEquipmentType = form.watch('equipment_type');
  const watchedInstallationDate = form.watch('installation_date');

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const finalEquipmentType = values.equipment_type === 'autre' 
        ? values.custom_equipment_type 
        : values.equipment_type;

      if (values.equipment_type === 'autre' && !values.custom_equipment_type?.trim()) {
        toast.error('Veuillez spécifier le type d\'équipement');
        return;
      }

      const submitData = {
        equipment_tag: values.equipment_tag || '',
        equipment_name: values.equipment_name,
        equipment_type: finalEquipmentType!,
        location: values.location,
        is_available: values.is_available,
        installation_date: values.installation_date?.toISOString()
      };

      if (data?.id) {
        await updateMutation.mutateAsync({ id: data.id, ...submitData });
        toast.success('Équipement mis à jour avec succès');
      } else {
        await createMutation.mutateAsync(submitData);
        toast.success('Équipement ajouté avec succès');
      }
      onSuccess();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>{data?.id ? 'Modifier l\'équipement' : 'Ajouter un équipement'}</DialogTitle>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="equipment_tag">TAG Équipement (optionnel)</Label>
            <Input {...form.register('equipment_tag')} placeholder="Ex: PO-001" />
            {form.formState.errors.equipment_tag && (
              <p className="text-red-500 text-sm">{form.formState.errors.equipment_tag.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="equipment_name">Nom de l'équipement</Label>
            <Input {...form.register('equipment_name')} placeholder="Ex: Pompe principale" />
            {form.formState.errors.equipment_name && (
              <p className="text-red-500 text-sm">{form.formState.errors.equipment_name.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="equipment_type">Type d'équipement</Label>
            <Select value={form.watch('equipment_type')} onValueChange={(value) => {
              form.setValue('equipment_type', value);
              if (value !== 'autre') {
                form.setValue('custom_equipment_type', '');
              }
            }}>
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

            {watchedEquipmentType === 'autre' && (
              <div>
                <Label htmlFor="custom_equipment_type">Spécifier le type</Label>
                <Input 
                  {...form.register('custom_equipment_type')} 
                  placeholder="Entrer le type d'équipement"
                />
                {form.formState.errors.custom_equipment_type && (
                  <p className="text-red-500 text-sm">{form.formState.errors.custom_equipment_type.message}</p>
                )}
              </div>
            )}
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
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_available"
                checked={form.watch('is_available')}
                onCheckedChange={(checked) => form.setValue('is_available', !!checked)}
              />
              <Label htmlFor="is_available">Disponible</Label>
            </div>
          </div>

          <div>
            <Label htmlFor="installation_date">Date d'installation</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {watchedInstallationDate ? format(watchedInstallationDate, 'dd/MM/yyyy', { locale: fr }) : 'Sélectionner une date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={watchedInstallationDate}
                  onSelect={(date) => form.setValue('installation_date', date)}
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            {data?.id ? 'Mettre à jour' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </div>
  );
}
