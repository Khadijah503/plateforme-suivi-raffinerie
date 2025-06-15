
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Circle, BarChart3, Settings, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEquipmentRegistry, useDeleteEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useCurrentAvailabilityStatus } from '@/hooks/useEquipmentAvailability';
import { EquipmentRegistryForm } from './forms/EquipmentRegistryForm';
import { EquipmentStatusChangeForm } from './forms/EquipmentStatusChangeForm';
import { AvailabilityMetrics } from './AvailabilityMetrics';
import { AvailabilityHistoryLog } from './AvailabilityHistoryLog';
import { EquipmentAvailabilityCalendar } from './EquipmentAvailabilityCalendar';
import { EquipmentFilteredList } from './EquipmentFilteredList';
import { EquipmentAnalyticsCharts } from './EquipmentAnalyticsCharts';
import { toast } from 'sonner';

export function EquipmentAvailabilityModule() {
  const [isRegistryFormOpen, setIsRegistryFormOpen] = useState(false);
  const [isStatusChangeFormOpen, setIsStatusChangeFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [selectedEquipmentForStatus, setSelectedEquipmentForStatus] = useState<{tag: string, status: boolean} | null>(null);

  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityStatus } = useCurrentAvailabilityStatus();
  const deleteMutation = useDeleteEquipmentRegistry();

  const getAvailabilityStatus = (equipmentTag: string) => {
    const status = availabilityStatus?.find(s => s.equipment_tag === equipmentTag);
    return status?.availability_status ?? true;
  };

  const handleDelete = async (equipmentId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
      try {
        await deleteMutation.mutateAsync(equipmentId);
        toast.success('Équipement supprimé avec succès');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const openStatusChangeForm = (equipmentTag: string, currentStatus: boolean) => {
    setSelectedEquipmentForStatus({ tag: equipmentTag, status: currentStatus });
    setIsStatusChangeFormOpen(true);
  };

  const openEditForm = (equipment: any) => {
    setEditingEquipment(equipment);
    setIsRegistryFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Disponibilité des Équipements</h2>
        <div className="flex gap-2">
          <Dialog open={isRegistryFormOpen} onOpenChange={setIsRegistryFormOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => setEditingEquipment(null)}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter équipement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <EquipmentRegistryForm 
                data={editingEquipment}
                onSuccess={() => {
                  setIsRegistryFormOpen(false);
                  setEditingEquipment(null);
                }}
                onCancel={() => {
                  setIsRegistryFormOpen(false);
                  setEditingEquipment(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={isStatusChangeFormOpen} onOpenChange={setIsStatusChangeFormOpen}>
            <DialogContent className="max-w-md">
              {selectedEquipmentForStatus && (
                <EquipmentStatusChangeForm 
                  equipmentTag={selectedEquipmentForStatus.tag}
                  currentStatus={selectedEquipmentForStatus.status}
                  onSuccess={() => {
                    setIsStatusChangeFormOpen(false);
                    setSelectedEquipmentForStatus(null);
                  }}
                  onCancel={() => {
                    setIsStatusChangeFormOpen(false);
                    setSelectedEquipmentForStatus(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Métriques de disponibilité */}
      <AvailabilityMetrics />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Analyse & Graphiques
          </TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <EquipmentFilteredList 
            equipmentRegistry={equipmentRegistry || []}
            availabilityStatus={availabilityStatus || []}
            onStatusChange={openStatusChangeForm}
            onEdit={openEditForm}
            onDelete={handleDelete}
            isDeleting={deleteMutation.isPending}
          />
        </TabsContent>
        
        <TabsContent value="analytics" className="space-y-4">
          <EquipmentAnalyticsCharts />
        </TabsContent>
        
        <TabsContent value="history" className="space-y-4">
          <EquipmentAvailabilityCalendar />
          <AvailabilityHistoryLog />
        </TabsContent>
      </Tabs>
    </div>
  );
}
