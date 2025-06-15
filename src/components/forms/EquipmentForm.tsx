
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateEquipmentRegistry, useUpdateEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';

interface EquipmentFormProps {
  data?: Tables<'equipment_registry'>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EquipmentForm({ data, onSuccess, onCancel }: EquipmentFormProps) {
  const [formData, setFormData] = useState({
    equipment_name: data?.equipment_name || '',
    equipment_tag: data?.equipment_tag || '',
    equipment_type: data?.equipment_type || '',
    location: data?.location || ''
  });

  const createMutation = useCreateEquipmentRegistry();
  const updateMutation = useUpdateEquipmentRegistry();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (data?.id) {
        await updateMutation.mutateAsync({ id: data.id, ...formData });
        toast.success('Équipement mis à jour avec succès');
      } else {
        await createMutation.mutateAsync(formData);
        toast.success('Équipement créé avec succès');
      }
      onSuccess?.();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {data?.id ? 'Modifier' : 'Ajouter'} un équipement
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="equipment_name">Nom de l'équipement</Label>
            <Input
              id="equipment_name"
              value={formData.equipment_name}
              onChange={(e) => setFormData({...formData, equipment_name: e.target.value})}
              required
            />
          </div>

          <div>
            <Label htmlFor="equipment_tag">TAG</Label>
            <Input
              id="equipment_tag"
              value={formData.equipment_tag}
              onChange={(e) => setFormData({...formData, equipment_tag: e.target.value})}
              required
            />
          </div>

          <div>
            <Label htmlFor="equipment_type">Type</Label>
            <Select 
              value={formData.equipment_type} 
              onValueChange={(value) => setFormData({...formData, equipment_type: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pompe">Pompe</SelectItem>
                <SelectItem value="compresseur">Compresseur</SelectItem>
                <SelectItem value="echangeur">Échangeur</SelectItem>
                <SelectItem value="reacteur">Réacteur</SelectItem>
                <SelectItem value="colonne">Colonne</SelectItem>
                <SelectItem value="four">Four</SelectItem>
                <SelectItem value="autre">Autre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Localisation</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              required
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit">
              {data?.id ? 'Mettre à jour' : 'Créer'}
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
