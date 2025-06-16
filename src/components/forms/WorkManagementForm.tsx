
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
import { Plus, X } from 'lucide-react';

const workManagementSchema = z.object({
  date: z.string().min(1, 'La date est requise'),
  equipment_type: z.string().min(1, 'Le type d\'équipement est requis'),
  tag_equipment: z.string().min(1, 'Le TAG de l\'équipement est requis'),
  location: z.string().min(1, 'La localisation est requise'),
  planned_action: z.string().min(1, 'L\'action prévue est requise'),
  responsible: z.string().min(1, 'Le responsable est requis'),
  realization_percentage: z.number().min(0).max(100),
  date_estimate: z.string().min(1, 'Le délai est requis'),
  status: z.enum(['pending', 'in_progress', 'completed', 'delayed']).default('pending'),
  comments: z.string().optional()
});

type WorkManagementFormData = z.infer<typeof workManagementSchema>;

interface WorkManagementFormProps {
  onSuccess: () => void;
  initialData?: any;
}

const defaultEquipmentTypes = ['moteur', 'pompe', 'vanne', 'compresseur', 'echangeur', 'colonne', 'reacteur', 'chaudiere', 'turbine'];
const defaultLocations = ['U400', 'U500', 'U170', 'U100', 'U140', 'U200', 'U300', 'U800'];

export function WorkManagementForm({ onSuccess, initialData }: WorkManagementFormProps) {
  const { toast } = useToast();
  const addWorkEntry = useAddWorkEntry();

  // États pour les listes modifiables
  const [equipmentTypes, setEquipmentTypes] = useState(defaultEquipmentTypes);
  const [locations, setLocations] = useState(defaultLocations);
  const [newEquipmentType, setNewEquipmentType] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [showCustomLocation, setShowCustomLocation] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<WorkManagementFormData>({
    resolver: zodResolver(workManagementSchema),
    defaultValues: initialData ? {
      date: initialData.date || new Date().toISOString().split('T')[0],
      equipment_type: initialData.equipment_type || '',
      tag_equipment: initialData.tag_equipment || '',
      location: initialData.location || '',
      planned_action: initialData.planned_action || '',
      responsible: initialData.responsible || '',
      realization_percentage: initialData.realization_percentage || 0,
      date_estimate: initialData.date_estimate || '',
      status: initialData.status || 'pending',
      comments: initialData.comments || ''
    } : {
      date: new Date().toISOString().split('T')[0],
      equipment_type: '',
      tag_equipment: '',
      location: '',
      planned_action: '',
      responsible: '',
      realization_percentage: 0,
      date_estimate: '',
      status: 'pending' as const,
      comments: ''
    }
  });

  const addEquipmentType = () => {
    if (newEquipmentType && !equipmentTypes.includes(newEquipmentType.toLowerCase())) {
      const newType = newEquipmentType.toLowerCase();
      setEquipmentTypes([...equipmentTypes, newType]);
      setValue('equipment_type', newType);
      setNewEquipmentType('');
    }
  };

  const addLocation = () => {
    if (newLocation && !locations.includes(newLocation.toUpperCase())) {
      const newLoc = newLocation.toUpperCase();
      setLocations([...locations, newLoc]);
      setValue('location', newLoc);
      setNewLocation('');
      setShowCustomLocation(false);
    }
  };

  const onSubmit = async (data: WorkManagementFormData) => {
    try {
      const workEntryData = {
        date: data.date,
        equipment_type: data.equipment_type,
        equipment_list: data.tag_equipment, // Utilisation du TAG pour la liste
        tag_equipment: data.tag_equipment,
        location: data.location,
        planned_action: data.planned_action,
        responsible: data.responsible,
        realization_percentage: data.realization_percentage,
        delay_days: '',
        date_estimate: data.date_estimate,
        realization_delay: '',
        comments: data.comments || '',
        status: data.status
      };
      
      await addWorkEntry.mutateAsync(workEntryData);
      toast({
        title: 'Succès',
        description: initialData ? 'Travail modifié avec succès' : 'Travail ajouté avec succès'
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de la sauvegarde du travail',
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Date */}
      <div>
        <Label htmlFor="date">Date *</Label>
        <Input
          id="date"
          type="date"
          {...register('date')}
        />
        {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>}
      </div>

      {/* Type d'équipement avec liste modifiable */}
      <div>
        <Label htmlFor="equipment_type">Type d'équipement *</Label>
        <div className="space-y-2">
          <Select 
            value={watch('equipment_type')} 
            onValueChange={(value) => setValue('equipment_type', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un type d'équipement" />
            </SelectTrigger>
            <SelectContent>
              {equipmentTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex gap-2">
            <Input
              placeholder="Ajouter un nouveau type d'équipement"
              value={newEquipmentType}
              onChange={(e) => setNewEquipmentType(e.target.value)}
              className="flex-1"
            />
            <Button type="button" onClick={addEquipmentType} size="sm" variant="outline">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {errors.equipment_type && <p className="text-red-500 text-sm mt-1">{errors.equipment_type.message}</p>}
      </div>

      {/* TAG de l'équipement */}
      <div>
        <Label htmlFor="tag_equipment">TAG de l'équipement *</Label>
        <Input
          id="tag_equipment"
          {...register('tag_equipment')}
          placeholder="Ex: P-101, V-202..."
        />
        {errors.tag_equipment && <p className="text-red-500 text-sm mt-1">{errors.tag_equipment.message}</p>}
      </div>

      {/* Localisation avec possibilité d'ajouter un lieu */}
      <div>
        <Label htmlFor="location">Localisation de l'équipement *</Label>
        <div className="space-y-2">
          {!showCustomLocation ? (
            <div className="flex gap-2">
              <Select 
                value={watch('location')} 
                onValueChange={(value) => setValue('location', value)}
              >
                <SelectTrigger className="flex-1">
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
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowCustomLocation(true)}
                size="sm"
              >
                Autre lieu
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                placeholder="Saisir un nouveau lieu"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="flex-1"
              />
              <Button type="button" onClick={addLocation} size="sm" variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowCustomLocation(false)}
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
        {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>}
      </div>

      {/* Action prévue */}
      <div>
        <Label htmlFor="planned_action">Action prévue *</Label>
        <Textarea
          id="planned_action"
          {...register('planned_action')}
          placeholder="Décrire l'action à réaliser..."
          rows={3}
        />
        {errors.planned_action && <p className="text-red-500 text-sm mt-1">{errors.planned_action.message}</p>}
      </div>

      {/* Responsable */}
      <div>
        <Label htmlFor="responsible">Responsable *</Label>
        <Input
          id="responsible"
          {...register('responsible')}
          placeholder="Nom du responsable"
        />
        {errors.responsible && <p className="text-red-500 text-sm mt-1">{errors.responsible.message}</p>}
      </div>

      {/* Réalisation en pourcentage */}
      <div>
        <Label htmlFor="realization_percentage">Réalisation (% d'avancement) *</Label>
        <Input
          id="realization_percentage"
          type="number"
          min="0"
          max="100"
          {...register('realization_percentage', { valueAsNumber: true })}
          placeholder="0"
        />
        {errors.realization_percentage && <p className="text-red-500 text-sm mt-1">{errors.realization_percentage.message}</p>}
      </div>

      {/* Délai */}
      <div>
        <Label htmlFor="date_estimate">Délai (Date limite) *</Label>
        <Input
          id="date_estimate"
          type="date"
          {...register('date_estimate')}
        />
        {errors.date_estimate && <p className="text-red-500 text-sm mt-1">{errors.date_estimate.message}</p>}
      </div>

      {/* Statut */}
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
            <SelectItem value="completed">Terminé</SelectItem>
            <SelectItem value="delayed">Retardé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Commentaires */}
      <div>
        <Label htmlFor="comments">Commentaires (optionnel)</Label>
        <Textarea
          id="comments"
          {...register('comments')}
          placeholder="Commentaires additionnels..."
          rows={2}
        />
      </div>

      {/* Boutons */}
      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sauvegarde...' : (initialData ? 'Modifier' : 'Ajouter')}
        </Button>
        <Button type="button" variant="outline" onClick={onSuccess}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
