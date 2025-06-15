
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddWaterTreatmentData } from '@/hooks/useWaterTreatmentData';
import { useToast } from '@/hooks/use-toast';

interface WaterTreatmentFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function WaterTreatmentForm({ onSuccess, initialData }: WaterTreatmentFormProps) {
  const { toast } = useToast();
  const addWaterTreatmentMutation = useAddWaterTreatmentData();

  const [formData, setFormData] = useState({
    equipment_name: initialData?.equipment_name || '',
    equipment_type: initialData?.equipment_type || 'circulation',
    equipment_tag: initialData?.equipment_tag || '',
    ph_level: initialData?.ph_level || '',
    ta_level: initialData?.ta_level || '',
    tac_level: initialData?.tac_level || '',
    cond_level: initialData?.cond_level || '',
    th_level: initialData?.th_level || '',
    sio2_level: initialData?.sio2_level || '',
    chlore_libre: initialData?.chlore_libre || '',
    phosphates: initialData?.phosphates || '',
    chaudiere_number: initialData?.chaudiere_number || '',
    status: initialData?.status || 'normal',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      equipment_name: formData.equipment_name,
      equipment_type: formData.equipment_type,
      equipment_tag: formData.equipment_tag || null,
      ph_level: formData.ph_level ? parseFloat(formData.ph_level) : null,
      ta_level: formData.ta_level ? parseFloat(formData.ta_level) : null,
      tac_level: formData.tac_level ? parseFloat(formData.tac_level) : null,
      cond_level: formData.cond_level ? parseFloat(formData.cond_level) : null,
      th_level: formData.th_level ? parseFloat(formData.th_level) : null,
      sio2_level: formData.sio2_level ? parseFloat(formData.sio2_level) : null,
      chlore_libre: formData.chlore_libre ? parseFloat(formData.chlore_libre) : null,
      phosphates: formData.phosphates ? parseFloat(formData.phosphates) : null,
      chaudiere_number: formData.chaudiere_number ? parseInt(formData.chaudiere_number) : null,
      status: formData.status || null,
      timestamp: new Date().toISOString(),
    };

    try {
      await addWaterTreatmentMutation.mutateAsync(submitData);
      toast({
        title: "Succès",
        description: "Données de traitement des eaux ajoutées avec succès",
      });
      onSuccess();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'ajout des données",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="equipment_name">Nom de l'équipement *</Label>
          <Input
            id="equipment_name"
            value={formData.equipment_name}
            onChange={(e) => handleInputChange('equipment_name', e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="equipment_type">Type d'équipement</Label>
          <Select value={formData.equipment_type} onValueChange={(value) => handleInputChange('equipment_type', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="circulation">Circulation</SelectItem>
              <SelectItem value="chaudiere">Chaudière</SelectItem>
              <SelectItem value="refroidissement">Refroidissement</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="equipment_tag">Tag équipement</Label>
          <Input
            id="equipment_tag"
            value={formData.equipment_tag}
            onChange={(e) => handleInputChange('equipment_tag', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="chaudiere_number">Numéro chaudière</Label>
          <Input
            id="chaudiere_number"
            type="number"
            value={formData.chaudiere_number}
            onChange={(e) => handleInputChange('chaudiere_number', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div>
          <Label htmlFor="ph_level">pH</Label>
          <Input
            id="ph_level"
            type="number"
            step="0.01"
            value={formData.ph_level}
            onChange={(e) => handleInputChange('ph_level', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ta_level">TA (°F)</Label>
          <Input
            id="ta_level"
            type="number"
            step="0.01"
            value={formData.ta_level}
            onChange={(e) => handleInputChange('ta_level', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="tac_level">TAC (°F)</Label>
          <Input
            id="tac_level"
            type="number"
            step="0.01"
            value={formData.tac_level}
            onChange={(e) => handleInputChange('tac_level', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="cond_level">Conductivité (µs/cm)</Label>
          <Input
            id="cond_level"
            type="number"
            step="0.01"
            value={formData.cond_level}
            onChange={(e) => handleInputChange('cond_level', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div>
          <Label htmlFor="th_level">TH (mg/l)</Label>
          <Input
            id="th_level"
            type="number"
            step="0.01"
            value={formData.th_level}
            onChange={(e) => handleInputChange('th_level', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="sio2_level">SiO2 (mg/l)</Label>
          <Input
            id="sio2_level"
            type="number"
            step="0.01"
            value={formData.sio2_level}
            onChange={(e) => handleInputChange('sio2_level', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="chlore_libre">Chlore libre (mg/l)</Label>
          <Input
            id="chlore_libre"
            type="number"
            step="0.01"
            value={formData.chlore_libre}
            onChange={(e) => handleInputChange('chlore_libre', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="phosphates">Phosphates (mg/l)</Label>
          <Input
            id="phosphates"
            type="number"
            step="0.01"
            value={formData.phosphates}
            onChange={(e) => handleInputChange('phosphates', e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="status">Statut</Label>
        <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="attention">Attention</SelectItem>
            <SelectItem value="critique">Critique</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="submit" disabled={addWaterTreatmentMutation.isPending}>
          {addWaterTreatmentMutation.isPending ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
