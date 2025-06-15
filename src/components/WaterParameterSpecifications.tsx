
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useWaterParameterLimits, useUpdateWaterParameterLimits } from '@/hooks/useWaterParameterLimits';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Edit2, Save, X } from 'lucide-react';

interface Parameter {
  id: string;
  parameter_name: string;
  equipment_type: string;
  min_value?: number;
  max_value?: number;
  unit: string;
}

export function WaterParameterSpecifications() {
  const { toast } = useToast();
  const { hasRole } = useAuth();
  const { data: limits, isLoading } = useWaterParameterLimits();
  const updateMutation = useUpdateWaterParameterLimits();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{ min_value?: number; max_value?: number }>({});

  const isAdmin = hasRole('admin');

  const handleEdit = (param: Parameter) => {
    setEditingId(param.id);
    setEditValues({
      min_value: param.min_value || undefined,
      max_value: param.max_value || undefined
    });
  };

  const handleSave = async (param: Parameter) => {
    try {
      await updateMutation.mutateAsync({
        id: param.id,
        min_value: editValues.min_value,
        max_value: editValues.max_value
      });
      setEditingId(null);
      toast({
        title: "Succès",
        description: "Spécifications mises à jour",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la mise à jour",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValues({});
  };

  const getStatusBadge = (param: Parameter) => {
    if (param.min_value && param.max_value) {
      return <Badge variant="default">Plage: {param.min_value} - {param.max_value}</Badge>;
    } else if (param.max_value) {
      return <Badge variant="secondary">Max: {param.max_value}</Badge>;
    } else if (param.min_value) {
      return <Badge variant="outline">Min: {param.min_value}</Badge>;
    }
    return <Badge variant="outline">Non défini</Badge>;
  };

  const getParameterLabel = (paramName: string) => {
    const labels: Record<string, string> = {
      'ph_level': 'pH',
      'ta_level': 'TA',
      'tac_level': 'TAC',
      'cond_level': 'Conductivité',
      'th_level': 'TH',
      'sio2_level': 'SiO2',
      'chlore_libre': 'Chlore libre',
      'phosphates': 'Phosphates'
    };
    return labels[paramName] || paramName;
  };

  const getEquipmentLabel = (equipmentType: string) => {
    return equipmentType === 'circulation' ? 'Eau de refroidissement' : 'Chaudière';
  };

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spécifications des Paramètres d'Eau</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {limits?.map((param) => (
            <div key={param.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">{getParameterLabel(param.parameter_name)}</h4>
                <p className="text-sm text-gray-600">{getEquipmentLabel(param.equipment_type)}</p>
              </div>
              
              {editingId === param.id ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-xs">Min:</span>
                    <Input
                      type="number"
                      step="0.1"
                      className="w-20 h-8"
                      value={editValues.min_value || ''}
                      onChange={(e) => setEditValues(prev => ({
                        ...prev,
                        min_value: e.target.value ? parseFloat(e.target.value) : undefined
                      }))}
                      placeholder="Min"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs">Max:</span>
                    <Input
                      type="number"
                      step="0.1"
                      className="w-20 h-8"
                      value={editValues.max_value || ''}
                      onChange={(e) => setEditValues(prev => ({
                        ...prev,
                        max_value: e.target.value ? parseFloat(e.target.value) : undefined
                      }))}
                      placeholder="Max"
                    />
                  </div>
                  <span className="text-sm text-gray-500">{param.unit}</span>
                  <Button size="sm" onClick={() => handleSave(param)} disabled={updateMutation.isPending}>
                    <Save className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCancel}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {getStatusBadge(param)}
                  <span className="text-sm text-gray-500">{param.unit}</span>
                  {isAdmin && (
                    <Button variant="outline" size="sm" onClick={() => handleEdit(param)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
