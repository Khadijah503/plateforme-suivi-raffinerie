
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useMaintenanceTasks, useDeleteMaintenanceTask } from '@/hooks/useMaintenanceTasks';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

export function MaintenanceTasksTable() {
  const { data: tasksData, isLoading } = useMaintenanceTasks();
  const { data: equipmentData } = useEquipmentRegistry();
  const deleteMutation = useDeleteMaintenanceTask();
  const { hasRole } = useAuth();
  const { toast } = useToast();
  const [editingData, setEditingData] = useState<Tables<'maintenance_tasks'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const canEdit = hasRole('operator', 'maintenance') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({
          title: "Succès",
          description: "Tâche supprimée avec succès",
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Erreur lors de la suppression",
          variant: "destructive",
        });
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">Terminée</Badge>;
      case 'in_progress':
        return <Badge variant="secondary">En cours</Badge>;
      case 'pending':
        return <Badge variant="outline">En attente</Badge>;
      case 'overdue':
        return <Badge variant="destructive">En retard</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getEquipmentName = (equipmentId: string | null) => {
    if (!equipmentId || !equipmentData) return '-';
    const equipment = equipmentData.find(eq => eq.id === equipmentId);
    return equipment ? equipment.equipment_name : '-';
  };

  const columns = [
    {
      key: 'task_title',
      label: 'Titre',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'equipment_id',
      label: 'Équipement',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => getEquipmentName(value)
    },
    {
      key: 'assigned_to',
      label: 'Assigné à',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => getStatusBadge(value)
    },
    {
      key: 'percentage_completed',
      label: 'Progression',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any) => `${value || 0}%`
    },
    {
      key: 'due_date',
      label: 'Date d\'échéance',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => value ? new Date(value).toLocaleDateString('fr-FR') : '-'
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
    <div className="flex gap-2">
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => {
          setEditingData(row);
          setIsFormOpen(true);
        }}
      >
        <Edit className="w-4 h-4" />
      </Button>
      {canDelete && (
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleDelete(row.id)}
          disabled={deleteMutation.isPending}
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
        data={tasksData || []}
        columns={columns}
        title="Tâches de Maintenance"
        enableSearch={true}
        enableFilters={true}
        enableExport={true}
        pageSize={15}
        actions={actions}
      />
      
      {canEdit && (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button 
              className="mt-4"
              onClick={() => setEditingData(null)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une tâche
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-4">
                {editingData ? 'Modifier' : 'Ajouter'} une tâche de maintenance
              </h2>
              <p>Formulaire de maintenance à implémenter</p>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setIsFormOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={() => setIsFormOpen(false)}>
                  Enregistrer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
