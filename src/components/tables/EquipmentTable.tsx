
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus, Settings, Power } from 'lucide-react';
import { useEquipmentRegistry, useDeleteEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useCurrentAvailabilityStatus, useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { EquipmentForm } from '@/components/forms/EquipmentForm';
import { EquipmentRegistryForm } from '@/components/equipment/forms/EquipmentRegistryForm';
import { EquipmentStatusChangeForm } from '@/components/equipment/forms/EquipmentStatusChangeForm';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Tables } from '@/integrations/supabase/types';

export function EquipmentTable() {
  const { data: equipmentData, isLoading } = useEquipmentRegistry();
  const { data: availabilityStatus } = useCurrentAvailabilityStatus();
  const { data: availabilityHistory } = useEquipmentAvailability();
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

  const getAvailabilityBadge = (equipmentTag: string) => {
    const isAvailable = getAvailabilityStatus(equipmentTag);
    return isAvailable ? (
      <Badge variant="default" className="bg-green-500">Disponible</Badge>
    ) : (
      <Badge variant="destructive">Indisponible</Badge>
    );
  };

  const openStatusChangeForm = (equipmentTag: string) => {
    const currentStatus = getAvailabilityStatus(equipmentTag);
    setSelectedEquipmentForStatus({ tag: equipmentTag, status: currentStatus });
    setIsStatusChangeOpen(true);
  };

  // Enrichir les données d'équipements avec l'historique pour l'export
  const enrichedData = equipmentData?.map(equipment => {
    const currentStatus = getAvailabilityStatus(equipment.equipment_tag);
    const equipmentHistory = availabilityHistory?.filter(log => 
      log.equipment_tag === equipment.equipment_tag
    ) || [];
    
    return {
      ...equipment,
      current_availability_status: currentStatus,
      status_change_count: equipmentHistory.length,
      last_status_change: equipmentHistory[0]?.changed_at || null
    };
  }) || [];

  const columns = [
    {
      key: 'equipment_name',
      label: 'Nom',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'equipment_tag',
      label: 'TAG',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="font-mono">{value}</span>
    },
    {
      key: 'equipment_type',
      label: 'Type',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="capitalize">{value}</span>
    },
    {
      key: 'location',
      label: 'Localisation',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'current_availability_status',
      label: 'Disponibilité',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any, row: any) => getAvailabilityBadge(row.equipment_tag)
    },
    {
      key: 'created_at',
      label: 'Date création',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  const actions = canEdit ? (row: any) => (
    <div className="flex gap-1">
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => openStatusChangeForm(row.equipment_tag)}
        title="Changer le statut"
      >
        <Power className="w-4 h-4" />
      </Button>
      
      <Dialog>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setEditingData(row)}
            title="Modifier les informations"
          >
            <Edit className="w-4 h-4" />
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
      
      {canDelete && (
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleDelete(row.id)}
          disabled={deleteMutation.isPending}
          title="Supprimer"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )}
    </div>
  ) : undefined;

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div>
      <AdvancedDataTable
        data={enrichedData}
        columns={columns}
        title="Registre des Équipements"
        enableSearch={true}
        enableFilters={true}
        enableExport={true}
        pageSize={15}
        actions={actions}
      />
      
      {canEdit && (
        <>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button 
                className="mt-4"
                onClick={() => setEditingData(null)}
              >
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
