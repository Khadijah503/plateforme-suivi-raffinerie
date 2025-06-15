
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus, Power, Play } from 'lucide-react';
import { useShutdownStartupData, useDeleteShutdownStartupData, useCreateShutdownStartupData } from '@/hooks/useShutdownStartupData';
import { ShutdownStartupForm } from '@/components/forms/ShutdownStartupForm';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

interface ShutdownStartupTableProps {
  unitFilter?: string;
}

export function ShutdownStartupTable({ unitFilter }: ShutdownStartupTableProps) {
  const { data: shutdownData, isLoading } = useShutdownStartupData();
  const deleteMutation = useDeleteShutdownStartupData();
  const createMutation = useCreateShutdownStartupData();
  const { hasRole } = useAuth();
  const { toast } = useToast();
  const [editingData, setEditingData] = useState<Tables<'shutdown_startup_events'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const canEdit = hasRole('operator', 'shutdown_startup') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  // Filtrer les données par unité si spécifié
  const filteredData = unitFilter 
    ? shutdownData?.filter(item => item.unit_name === unitFilter) || []
    : shutdownData || [];

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({
          title: "Succès",
          description: "Événement supprimé avec succès",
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

  const handleQuickAction = async (unitName: string, eventType: 'shutdown' | 'startup') => {
    try {
      await createMutation.mutateAsync({
        unit_name: unitName,
        event_type: eventType,
        start_time: new Date().toISOString(),
        status: 'ongoing',
        impact_level: 'medium',
        reason: `${eventType === 'shutdown' ? 'Arrêt' : 'Démarrage'} rapide via interface`
      });
      toast({
        title: "Succès",
        description: `${eventType === 'shutdown' ? 'Arrêt' : 'Démarrage'} enregistré avec succès`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'enregistrement",
        variant: "destructive",
      });
    }
  };

  const getEventTypeBadge = (eventType: string) => {
    switch (eventType) {
      case 'startup':
        return <Badge variant="default" className="bg-green-500">Démarrage</Badge>;
      case 'shutdown':
        return <Badge variant="secondary" className="bg-orange-500">Arrêt</Badge>;
      case 'planned_shutdown':
        return <Badge variant="outline" className="bg-blue-500">Arrêt planifié</Badge>;
      case 'emergency_shutdown':
        return <Badge variant="destructive">Arrêt d'urgence</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'planned':
        return <Badge variant="outline">Planifié</Badge>;
      case 'ongoing':
        return <Badge variant="secondary" className="bg-yellow-500">En cours</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-500">Terminé</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Annulé</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const getImpactBadge = (impact: string | null) => {
    switch (impact) {
      case 'low':
        return <Badge variant="outline" className="bg-green-100">Faible</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-500">Moyen</Badge>;
      case 'high':
        return <Badge variant="secondary" className="bg-orange-500">Élevé</Badge>;
      case 'critical':
        return <Badge variant="destructive">Critique</Badge>;
      default:
        return <Badge variant="outline">-</Badge>;
    }
  };

  const columns = [
    {
      key: 'unit_name',
      label: 'Unité',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="capitalize">{value}</span>
    },
    {
      key: 'event_type',
      label: 'Type',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => getEventTypeBadge(value)
    },
    {
      key: 'start_time',
      label: 'Date/Heure début',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => new Date(value).toLocaleString('fr-FR')
    },
    {
      key: 'end_time',
      label: 'Date/Heure fin',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => value ? new Date(value).toLocaleString('fr-FR') : '-'
    },
    {
      key: 'duration_hours',
      label: 'Durée (h)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any) => value ? `${value}h` : '-'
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
      key: 'impact_level',
      label: 'Impact',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => getImpactBadge(value)
    },
    {
      key: 'reason',
      label: 'Cause/Raison',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => (
        <span className="max-w-xs truncate" title={value || ''}>
          {value || '-'}
        </span>
      )
    },
    {
      key: 'planned_works',
      label: 'Travaux prévus',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => value ? <Badge className="bg-blue-500">Oui</Badge> : <Badge variant="outline">Non</Badge>
    },
    {
      key: 'observations',
      label: 'Observations',
      sortable: false,
      filterable: false,
      type: 'text' as const,
      render: (value: any) => (
        <span className="max-w-xs truncate" title={value || ''}>
          {value || '-'}
        </span>
      )
    }
  ];

  const actions = canEdit ? (row: any) => (
    <div className="flex gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setEditingData(row)}
          >
            <Edit className="w-4 h-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <ShutdownStartupForm 
            initialData={editingData} 
            onSuccess={() => setEditingData(null)}
          />
        </DialogContent>
      </Dialog>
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
      {/* Actions rapides pour l'unité */}
      {unitFilter && canEdit && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Actions rapides - {unitFilter}</h3>
          <div className="flex gap-2">
            <Button 
              onClick={() => handleQuickAction(unitFilter, 'shutdown')}
              variant="destructive"
              size="sm"
            >
              <Power className="w-4 h-4 mr-2" />
              Arrêter l'unité
            </Button>
            <Button 
              onClick={() => handleQuickAction(unitFilter, 'startup')}
              variant="default"
              className="bg-green-500 hover:bg-green-600"
              size="sm"
            >
              <Play className="w-4 h-4 mr-2" />
              Démarrer l'unité
            </Button>
          </div>
        </div>
      )}

      <AdvancedDataTable
        data={filteredData}
        columns={columns}
        title={unitFilter ? `Événements - ${unitFilter}` : "Tous les événements d'Arrêts/Démarrages"}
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
              Ajouter un événement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <ShutdownStartupForm 
              initialData={editingData} 
              onSuccess={() => {
                setIsFormOpen(false);
                setEditingData(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
