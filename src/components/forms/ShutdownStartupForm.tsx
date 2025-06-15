
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAddShutdownStartupEvent } from '@/hooks/useShutdownStartupData';
import { useToast } from '@/hooks/use-toast';

interface ShutdownStartupFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function ShutdownStartupForm({ onSuccess, initialData }: ShutdownStartupFormProps) {
  const { toast } = useToast();
  const addEventMutation = useAddShutdownStartupEvent();

  const [formData, setFormData] = useState({
    unit_name: initialData?.unit_name || '',
    event_type: initialData?.event_type || 'shutdown',
    status: initialData?.status || 'planned',
    start_time: initialData?.start_time || '',
    end_time: initialData?.end_time || '',
    reason: initialData?.reason || '',
    cause_category: initialData?.cause_category || 'maintenance',
    impact_level: initialData?.impact_level || 'medium',
    operator_name: initialData?.operator_name || '',
    comments: initialData?.comments || '',
    observations: initialData?.observations || '',
    planned_works: initialData?.planned_works || false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      start_time: formData.start_time ? new Date(formData.start_time).toISOString() : new Date().toISOString(),
      end_time: formData.end_time ? new Date(formData.end_time).toISOString() : null,
      duration_hours: formData.end_time && formData.start_time ? 
        (new Date(formData.end_time).getTime() - new Date(formData.start_time).getTime()) / (1000 * 60 * 60) : null,
    };

    try {
      await addEventMutation.mutateAsync(submitData);
      toast({
        title: "Succès",
        description: "Événement d'arrêt/démarrage ajouté avec succès",
      });
      onSuccess();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'ajout de l'événement",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="unit_name">Unité *</Label>
          <Input
            id="unit_name"
            value={formData.unit_name}
            onChange={(e) => handleInputChange('unit_name', e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="event_type">Type d'événement</Label>
          <Select value={formData.event_type} onValueChange={(value) => handleInputChange('event_type', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="shutdown">Arrêt</SelectItem>
              <SelectItem value="startup">Démarrage</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="status">Statut</Label>
          <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="planned">Planifié</SelectItem>
              <SelectItem value="unplanned">Non planifié</SelectItem>
              <SelectItem value="emergency">Urgence</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="operator_name">Nom de l'opérateur</Label>
          <Input
            id="operator_name"
            value={formData.operator_name}
            onChange={(e) => handleInputChange('operator_name', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="start_time">Heure de début</Label>
          <Input
            id="start_time"
            type="datetime-local"
            value={formData.start_time}
            onChange={(e) => handleInputChange('start_time', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="end_time">Heure de fin</Label>
          <Input
            id="end_time"
            type="datetime-local"
            value={formData.end_time}
            onChange={(e) => handleInputChange('end_time', e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reason">Raison</Label>
        <Textarea
          id="reason"
          value={formData.reason}
          onChange={(e) => handleInputChange('reason', e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="cause_category">Catégorie de cause</Label>
          <Select value={formData.cause_category} onValueChange={(value) => handleInputChange('cause_category', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="technical">Technique</SelectItem>
              <SelectItem value="operational">Opérationnel</SelectItem>
              <SelectItem value="external">Externe</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="impact_level">Niveau d'impact</Label>
          <Select value={formData.impact_level} onValueChange={(value) => handleInputChange('impact_level', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Faible</SelectItem>
              <SelectItem value="medium">Moyen</SelectItem>
              <SelectItem value="high">Élevé</SelectItem>
              <SelectItem value="critical">Critique</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="comments">Commentaires</Label>
        <Textarea
          id="comments"
          value={formData.comments}
          onChange={(e) => handleInputChange('comments', e.target.value)}
          rows={3}
        />
      </div>

      <div>
        <Label htmlFor="observations">Observations</Label>
        <Textarea
          id="observations"
          value={formData.observations}
          onChange={(e) => handleInputChange('observations', e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="submit" disabled={addEventMutation.isPending}>
          {addEventMutation.isPending ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
