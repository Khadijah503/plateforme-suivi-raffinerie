
import { useState } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Trash2, Plus, Power } from 'lucide-react';
import { useEquipmentRegistry, useDeleteEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useCurrentAvailabilityStatus } from '@/hooks/useEquipmentAvailability';
import { EquipmentForm } from '@/components/forms/EquipmentForm';
import { EquipmentRegistryForm } from '@/components/equipment/forms/EquipmentRegistryForm';
import { EquipmentStatusChangeForm } from '@/components/equipment/forms/EquipmentStatusChangeForm';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Tables } from '@/integrations/supabase/types';

export function EquipmentModal() {
  const { data: equipmentData, isLoading } = useEquipmentRegistry();
  const { data: availabilityStatus } = useCurrentAvailabilityStatus();
  const deleteMutation = useDeleteEquipmentRegistry();
  const { hasRole } = useAuth();
  const [editingData, setEditingData] = useState<Tables<'equipment_registry'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isStatusChangeOpen, setIsStatusChangeOpen] = useState(false);
  const [selectedEquipmentForStatus, setSelectedEquipmentForStatus] = useState<{tag: string, status: boolean} | null>(null);

  const canEdit = hasRole('operator', 'equipment') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Équipement supprimé avec succès');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const getAvailabilityStatus = (equipmentTag: string) => {
    const status = availabilityStatus?.find(s => s.equipment_tag === equipmentTag);
    return status?.availability_status ?? true;
  };

  const openStatusChangeForm = (equipmentTag: string) => {
    const currentStatus = getAvailabilityStatus(equipmentTag);
    setSelectedEquipmentForStatus({ tag: equipmentTag, status: currentStatus });
    setIsStatusChangeOpen(true);
  };

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-4">
      {equipmentData?.map(equipment => (
        <Card key={equipment.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{equipment.equipment_name}</CardTitle>
                <div className="text-sm text-gray-600">
                  {equipment.equipment_tag} - {equipment.location}
                </div>
              </div>
              <Badge variant={getAvailabilityStatus(equipment.equipment_tag) ? "default" : "destructive"} 
                     className={getAvailabilityStatus(equipment.equipment_tag) ? "bg-green-500" : ""}>
                {getAvailabilityStatus(equipment.equipment_tag) ? 'Disponible' : 'Indisponible'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {canEdit && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => openStatusChangeForm(equipment.equipment_tag)}
                  >
                    <Power className="w-4 h-4 mr-2" />
                    Changer Status
                  </Button>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setEditingData(equipment)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Modifier
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <EquipmentRegistryForm 
                        data={editingData} 
                        onSuccess={() => setEditingData(null)}
                        onCancel={() => setEditingData(null)}
                      />
                    </DialogContent>
                  </Dialog>
                </>
              )}
              
              {canDelete && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleDelete(equipment.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
      
      {canEdit && (
        <>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingData(null)}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un équipement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <EquipmentRegistryForm 
                data={editingData} 
                onSuccess={() => {
                  setIsFormOpen(false);
                  setEditingData(null);
                }}
                onCancel={() => {
                  setIsFormOpen(false);
                  setEditingData(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={isStatusChangeOpen} onOpenChange={setIsStatusChangeOpen}>
            <DialogContent className="max-w-md">
              {selectedEquipmentForStatus && (
                <EquipmentStatusChangeForm 
                  equipmentTag={selectedEquipmentForStatus.tag}
                  currentStatus={selectedEquipmentForStatus.status}
                  onSuccess={() => {
                    setIsStatusChangeOpen(false);
                    setSelectedEquipmentForStatus(null);
                  }}
                  onCancel={() => {
                    setIsStatusChangeOpen(false);
                    setSelectedEquipmentForStatus(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
