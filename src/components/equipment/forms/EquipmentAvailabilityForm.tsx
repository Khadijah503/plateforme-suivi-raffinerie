import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useUpdateEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { toast } from 'sonner';
import { Power } from 'lucide-react';

interface EquipmentAvailabilityFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EquipmentAvailabilityForm({ onSuccess, onCancel }: EquipmentAvailabilityFormProps) {
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState(true);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: equipmentRegistry } = useEquipmentRegistry();
  const updateMutation = useUpdateEquipmentAvailability();

  const filteredEquipment = equipmentRegistry?.filter(eq => eq.equipment_tag) || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEquipment) {
      toast.error('Veuillez sélectionner un équipement');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateMutation.mutateAsync({
        equipment_tag: selectedEquipment,
        availability_status: availabilityStatus,
        reason: reason || null,
        changed_at: new Date().toISOString()
      });
      
      toast.success('Statut de disponibilité mis à jour avec succès');
      onSuccess?.();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du statut');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Power className="w-5 h-5 text-blue-500" />
          Changer le Statut de Disponibilité
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="equipment">Équipement</Label>
            <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un équipement" />
              </SelectTrigger>
              <SelectContent>
                {equipmentRegistry?.map(equipment => (
                  <SelectItem key={equipment.id} value={equipment.equipment_tag}>
                    {equipment.equipment_tag} - {equipment.equipment_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="availability"
              checked={availabilityStatus}
              onCheckedChange={setAvailabilityStatus}
            />
            <Label htmlFor="availability">
              {availabilityStatus ? 'Disponible' : 'Indisponible'}
            </Label>
          </div>

          <div>
            <Label htmlFor="reason">Motif (optionnel)</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Raison du changement de statut..."
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
