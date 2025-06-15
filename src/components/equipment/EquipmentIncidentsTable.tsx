
import { useState } from 'react';
import { AdvancedDataTable } from '../tables/AdvancedDataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2 } from 'lucide-react';
import { useEquipmentIncidents, useDeleteEquipmentIncident } from '@/hooks/useEquipmentIncidents';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface EquipmentIncidentsTableProps {
  onEdit: (data: any) => void;
}

export function EquipmentIncidentsTable({ onEdit }: EquipmentIncidentsTableProps) {
  const { data: incidentsData, isLoading } = useEquipmentIncidents();
  const deleteMutation = useDeleteEquipmentIncident();
  const { hasRole } = useAuth();

  const canEdit = hasRole('operator', 'equipment') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet incident ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Incident supprimé avec succès');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">Terminé</Badge>;
      case 'in_progress':
        return <Badge variant="secondary" className="bg-blue-500">En cours</Badge>;
      case 'pending':
        return <Badge variant="outline">En attente</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Annulé</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const getIncidentTypeBadge = (type: string) => {
    switch (type) {
      case 'sans_arret':
        return <Badge variant="secondary" className="bg-yellow-500">Sans arrêt</Badge>;
      case 'avec_arret':
        return <Badge variant="destructive">Avec arrêt</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const columns = [
    {
      key: 'date_time',
      label: 'Date/Heure',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => new Date(value).toLocaleString('fr-FR')
    },
    {
      key: 'equipment_type',
      label: 'Type équipement',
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
      key: 'location',
      label: 'Localisation',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'incident_type',
      label: 'Type incident',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => getIncidentTypeBadge(value)
    },
    {
      key: 'planned_action',
      label: 'Action prévue',
      sortable: false,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => (
        <div className="max-w-xs truncate" title={value}>
          {value}
        </div>
      )
    },
    {
      key: 'responsible',
      label: 'Responsable',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'completion_percentage',
      label: 'Réalisation (%)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any) => `${value || 0}%`
    },
    {
      key: 'cause_analysis',
      label: 'Analyse causes',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => value ? <Badge variant="default" className="bg-green-500">Oui</Badge> : <Badge variant="outline">Non</Badge>
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => getStatusBadge(value)
    }
  ];

  const actions = canEdit ? (row: any) => (
    <div className="flex gap-2">
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => onEdit(row)}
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
    <AdvancedDataTable
      data={incidentsData || []}
      columns={columns}
      title="Incidents sur Équipements"
      enableSearch={true}
      enableFilters={true}
      enableExport={true}
      pageSize={15}
      actions={actions}
    />
  );
}
