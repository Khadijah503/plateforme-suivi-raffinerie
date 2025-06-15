
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useProductQualityData, useDeleteProductQualityData } from '@/hooks/useProductQualityData';
import { ProductQualityForm } from '@/components/forms/ProductQualityForm';
import { ValidatedValue } from '@/components/quality/ValidatedValue';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

export function ProductQualityTable() {
  const { data: qualityData, isLoading } = useProductQualityData();
  const deleteMutation = useDeleteProductQualityData();
  const { hasRole } = useAuth();
  const { toast } = useToast();
  const [editingData, setEditingData] = useState<Tables<'product_quality_data'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const canEdit = hasRole('operator', 'product_quality') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({
          title: "Succès",
          description: "Données supprimées avec succès",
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

  const columns = [
    {
      key: 'product_name',
      label: 'Produit',
      sortable: true,
      filterable: true,
      type: 'text' as const
    },
    {
      key: 'batch_number',
      label: 'N° Lot',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="font-mono">{value}</span>
    },
    {
      key: 'evaporation_95',
      label: '95% évap. butane',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="evaporation_95"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'tv_el',
      label: 'TV EL',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="tv_el"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'point_initial',
      label: 'Point Initial Naphta',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="point_initial"
          value={value}
          testDate={row.test_date}
          unit="°C"
        />
      )
    },
    {
      key: 'point_final',
      label: 'Point Final Naphta',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="point_final"
          value={value}
          testDate={row.test_date}
          unit="°C"
        />
      )
    },
    {
      key: 'tv_reformat',
      label: 'TV reformat',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="tv_reformat"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'reformat_10',
      label: '10% reformat',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="reformat_10"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'flash_kero',
      label: 'Flash Kéro',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="flash_kero"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'cristallisation',
      label: 'Cristallisation Kéro',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="cristallisation"
          value={value}
          testDate={row.test_date}
          unit="°C"
        />
      )
    },
    {
      key: 'trouble',
      label: '90% GOT',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="90_got"
          value={value}
          testDate={row.test_date}
          unit="°C"
        />
      )
    },
    {
      key: 'trouble_got',
      label: 'Trouble GOT',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="trouble_got"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'flash_got',
      label: 'Flash GOT',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="flash_got"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'cetane',
      label: 'Cétane GOT',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="cetane"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'viscosity',
      label: 'Viscosité RSV',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="viscosity_rsv"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'ecoulement_rsv',
      label: 'Écoulement RSV',
      sortable: true,
      filterable: true,
      type: 'number' as const,
      render: (value: any, row: any) => (
        <ValidatedValue
          productName={row.product_name}
          parameterName="ecoulement_rsv"
          value={value}
          testDate={row.test_date}
        />
      )
    },
    {
      key: 'gasoil_disposition',
      label: 'Disposition Gasoil',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => {
        const displayValue = value === 'entierement_rsv' ? 'Entièrement RSV' :
                           value === 'partiellement_rsv' ? 'Partiellement RSV' :
                           value === 'entierement_mdp' ? 'Entièrement MDP' : value;
        return <span className="text-sm">{displayValue}</span>;
      }
    },
    {
      key: 'test_date',
      label: 'Date test',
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
          <ProductQualityForm 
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
        data={qualityData || []}
        columns={columns}
        title="Données de Qualité des Produits"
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
              Ajouter un test
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <ProductQualityForm 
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
      )}
    </div>
  );
}
