
import { useState } from 'react';
import { AdvancedDataTable } from './AdvancedDataTable';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit, Trash2, Plus, Filter } from 'lucide-react';
import { useWaterTreatmentData, useDeleteWaterTreatmentData } from '@/hooks/useWaterTreatmentData';
import { WaterTreatmentForm } from '@/components/forms/WaterTreatmentForm';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

interface NumericRange {
  min?: number;
  max?: number;
}

interface NumericFilters {
  ph_level?: NumericRange;
  ta_level?: NumericRange;
  tac_level?: NumericRange;
  cond_level?: NumericRange;
  th_level?: NumericRange;
  sio2_level?: NumericRange;
  chlore_libre?: NumericRange;
  phosphates?: NumericRange;
}

export function WaterTreatmentTableWithRanges() {
  const { data: waterData, isLoading } = useWaterTreatmentData();
  const deleteMutation = useDeleteWaterTreatmentData();
  const { hasRole } = useAuth();
  const { toast } = useToast();
  const [editingData, setEditingData] = useState<Tables<'water_treatment_data'> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [numericFilters, setNumericFilters] = useState<NumericFilters>({});
  
  // Filtres catégoriels
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [equipmentTypeFilter, setEquipmentTypeFilter] = useState('all');
  const [chaudiereNumberFilter, setChaudiereNumberFilter] = useState('all');

  const canEdit = hasRole('operator', 'water_treatment') || hasRole('admin') || hasRole('supervisor');
  const canDelete = hasRole('admin') || hasRole('supervisor');

  // Seuils prédéfinis selon les spécifications
  const predefinedLimits = {
    circulation: {
      ph_level: { min: 8.1, max: 8.3 },
      ta_level: { min: 20, max: 40 },
      tac_level: { min: 40, max: 70 },
      cond_level: { max: 1500 },
      th_level: { max: 0.2 },
      sio2_level: { max: 150 },
      chlore_libre: { max: 0.2 }
    },
    chaudiere: {
      ph_level: { min: 10.5, max: 12 },
      ta_level: { min: 30, max: 60 },
      tac_level: { min: 60, max: 120 },
      cond_level: { max: 5000 },
      sio2_level: { min: 20, max: 40 },
      phosphates: { min: 30, max: 60 }
    }
  };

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
    if (!value) return 'normal';
    
    const limit = predefinedLimits[equipmentType as keyof typeof predefinedLimits]?.[parameterName as keyof typeof predefinedLimits.circulation];
    
    if (!limit) return 'normal';
    
    if (limit.min && value < limit.min) return 'critical';
    if (limit.max && value > limit.max) return 'critical';
    
    // Warning thresholds (10% margin)
    if (limit.min && value < limit.min * 1.1) return 'warning';
    if (limit.max && value > limit.max * 0.9) return 'warning';
    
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

  // Obtenir les valeurs uniques pour les filtres
  const getUniqueEquipments = () => {
    if (!waterData) return [];
    return [...new Set(waterData.map(item => item.equipment_name))];
  };

  const getUniqueChaudiereNumbers = () => {
    if (!waterData) return [];
    return [...new Set(waterData.filter(item => item.chaudiere_number).map(item => item.chaudiere_number))];
  };

  const applyFilters = (data: any[]) => {
    return data.filter(item => {
      // Filtres numériques
      const numericMatch = Object.entries(numericFilters).every(([param, range]) => {
        const value = item[param];
        if (!range || value === null) return true;
        
        if (range.min !== undefined && value < range.min) return false;
        if (range.max !== undefined && value > range.max) return false;
        
        return true;
      });

      // Filtres catégoriels
      const equipmentMatch = equipmentFilter === 'all' || item.equipment_name === equipmentFilter;
      const typeMatch = equipmentTypeFilter === 'all' || item.equipment_type === equipmentTypeFilter;
      const chaudiereMatch = chaudiereNumberFilter === 'all' || item.chaudiere_number?.toString() === chaudiereNumberFilter;
      
      return numericMatch && equipmentMatch && typeMatch && chaudiereMatch;
    });
  };

  const filteredData = waterData ? applyFilters(waterData) : [];

  const updateNumericFilter = (parameter: string, type: 'min' | 'max', value: string) => {
    const numValue = value === '' ? undefined : parseFloat(value);
    setNumericFilters(prev => ({
      ...prev,
      [parameter]: {
        ...prev[parameter],
        [type]: numValue
      }
    }));
  };

  const clearFilters = () => {
    setNumericFilters({});
    setEquipmentFilter('all');
    setEquipmentTypeFilter('all');
    setChaudiereNumberFilter('all');
  };

  const numericParameters = [
    { key: 'ph_level', label: 'pH' },
    { key: 'ta_level', label: 'TA (°F)' },
    { key: 'tac_level', label: 'TAC (°F)' },
    { key: 'cond_level', label: 'Conductivité (µs/cm)' },
    { key: 'th_level', label: 'TH (mg/l)' },
    { key: 'sio2_level', label: 'SiO2 (mg/l)' },
    { key: 'chlore_libre', label: 'Chlore libre (mg/l)' },
    { key: 'phosphates', label: 'Phosphates (mg/l)' }
  ];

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
      render: (value: any) => <span className="capitalize">{value === 'circulation' ? 'Eau de refroidissement' : 'Chaudières-Générateurs de vapeur'}</span>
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
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Filtres avancés</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Masquer' : 'Afficher'} Filtres
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Effacer Filtres
              </Button>
            </div>
          </div>
        </CardHeader>
        {showFilters && (
          <CardContent className="space-y-6">
            {/* Filtres catégoriels */}
            <div>
              <h4 className="font-medium mb-3">Filtres catégoriels</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium">Équipement</Label>
                  <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les équipements</SelectItem>
                      {getUniqueEquipments().map(equipment => (
                        <SelectItem key={equipment} value={equipment}>{equipment}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Type d'équipement</Label>
                  <Select value={equipmentTypeFilter} onValueChange={setEquipmentTypeFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      <SelectItem value="circulation">Eau de refroidissement</SelectItem>
                      <SelectItem value="chaudiere">Chaudières-Générateurs de vapeur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">N° Chaudière</Label>
                  <Select value={chaudiereNumberFilter} onValueChange={setChaudiereNumberFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les numéros</SelectItem>
                      {getUniqueChaudiereNumbers().map(number => (
                        <SelectItem key={number} value={number?.toString() || ''}>{number}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Filtres par plages numériques */}
            <div>
              <h4 className="font-medium mb-3">Filtres par plages de valeurs</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {numericParameters.map(param => (
                  <div key={param.key} className="space-y-2">
                    <Label className="text-sm font-medium">{param.label}</Label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label className="text-xs text-gray-500">Min</Label>
                        <Input
                          type="number"
                          placeholder="Min"
                          step="0.01"
                          value={numericFilters[param.key]?.min ?? ''}
                          onChange={(e) => updateNumericFilter(param.key, 'min', e.target.value)}
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs text-gray-500">Max</Label>
                        <Input
                          type="number"
                          placeholder="Max"
                          step="0.01"
                          value={numericFilters[param.key]?.max ?? ''}
                          onChange={(e) => updateNumericFilter(param.key, 'max', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <AdvancedDataTable
        data={filteredData}
        columns={columns}
        title="Données de Traitement des Eaux"
        enableSearch={true}
        enableFilters={false}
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
