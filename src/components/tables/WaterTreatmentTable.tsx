
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useWaterTreatmentData, useDeleteWaterTreatmentData } from '@/hooks/useWaterTreatmentData';
import { useWaterParameterLimits } from '@/hooks/useWaterParameterLimits';
import { WaterTreatmentForm } from '@/components/forms/WaterTreatmentForm';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

export function WaterTreatmentTable() {
  const { data: waterData, isLoading } = useWaterTreatmentData();
  const { data: limits } = useWaterParameterLimits();
  const deleteMutation = useDeleteWaterTreatmentData();
  const { hasRole } = useAuth();
  const { toast } = useToast();
  const [editingData, setEditingData] = useState<Tables<'water_treatment_data'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const canEdit = hasRole('operator', 'water_treatment') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette mesure ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({
          title: "Succès",
          description: "Mesure supprimée avec succès",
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

  const getParameterStatus = (value: number | null, parameterName: string, equipmentType: string) => {
    if (!value || !limits) return 'normal';
    
    const limit = limits.find(l => 
      l.parameter_name === parameterName && 
      l.equipment_type === equipmentType
    );
    
    if (!limit) return 'normal';
    
    if (limit.min_value && value < limit.min_value) return 'critical';
    if (limit.max_value && value > limit.max_value) return 'critical';
    
    // Warning thresholds (10% margin)
    if (limit.min_value && value < limit.min_value * 1.1) return 'warning';
    if (limit.max_value && value > limit.max_value * 0.9) return 'warning';
    
    return 'normal';
  };

  const getCellColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-orange-100 text-orange-800';
      case 'normal':
        return 'bg-green-100 text-green-800';
      default:
        return '';
    }
  };

  const renderParameterCell = (value: any, parameterName: string, equipmentType: string) => {
    if (!value) return '-';
    
    const status = getParameterStatus(value, parameterName, equipmentType);
    const colorClass = getCellColor(status);
    
    return (
      <span className={`px-2 py-1 rounded ${colorClass}`}>
        {value.toFixed(2)}
      </span>
    );
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'normal':
        return <Badge variant="default" className="bg-green-500">Normal</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-orange-500">Attention</Badge>;
      case 'critical':
        return <Badge variant="destructive">Critique</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const columns = [
    {
      key: 'equipment_name',
      label: 'Équipement',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'equipment_type',
      label: 'Type',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="capitalize">{value === 'circulation' ? 'Eau de refroidissement' : 'Chaudière'}</span>
    },
    {
      key: 'chaudiere_number',
      label: 'N° Chaudière',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any) => value || '-'
    },
    {
      key: 'ph_level',
      label: 'pH',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'ph_level', row.equipment_type)
    },
    {
      key: 'ta_level',
      label: 'TA (°F)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'ta_level', row.equipment_type)
    },
    {
      key: 'tac_level',
      label: 'TAC (°F)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'tac_level', row.equipment_type)
    },
    {
      key: 'cond_level',
      label: 'COND (µs/cm)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'cond_level', row.equipment_type)
    },
    {
      key: 'th_level',
      label: 'TH (mg/l)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'th_level', row.equipment_type)
    },
    {
      key: 'sio2_level',
      label: 'SiO2 (mg/l)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'sio2_level', row.equipment_type)
    },
    {
      key: 'chlore_libre',
      label: 'Chlore libre (mg/l)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'chlore_libre', row.equipment_type)
    },
    {
      key: 'phosphates',
      label: 'Phosphates (mg/l)',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => renderParameterCell(value, 'phosphates', row.equipment_type)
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
      key: 'timestamp',
      label: 'Date/Heure',
      sortable: true,
      filterable: true,
      type: 'date' as const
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
          <WaterTreatmentForm 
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
      <AdvancedDataTable
        data={waterData || []}
        columns={columns}
        title="Données de Traitement des Eaux"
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
              Ajouter une mesure
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <WaterTreatmentForm 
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
