
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useCreateYieldStandard, useUpdateYieldStandard } from '@/hooks/useYieldStandards';
import { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { Trash2, Plus } from 'lucide-react';

interface YieldStandardFormProps {
  data?: Tables<'yield_standards'>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface YieldParameter {
  name: string;
  min: string;
  max: string;
  unit: string;
}

// Liste fixe des produits disponibles
const AVAILABLE_PRODUCTS = [
  { key: 'butane', label: 'Butane' },
  { key: 'essence_legere', label: 'Essence Légère' },
  { key: 'naphta', label: 'Naphta' },
  { key: 'kerosene', label: 'Kérosène' },
  { key: 'got', label: 'GOT' },
  { key: 'rsv', label: 'RSV' }
];

export function YieldStandardForm({ data, onSuccess, onCancel }: YieldStandardFormProps) {
  // Initialiser les paramètres à partir des données existantes
  const initializeParameters = (): YieldParameter[] => {
    if (data?.parameters && typeof data.parameters === 'object') {
      const params = data.parameters as Record<string, any>;
      return Object.entries(params).map(([key, value]) => ({
        name: key,
        min: value.min?.toString() || '',
        max: value.max?.toString() || '',
        unit: value.unit || '%'
      }));
    }
    return [];
  };

  const [formData, setFormData] = useState({
    standard_name: data?.standard_name || '',
    description: data?.description || '',
    valid_from: data?.valid_from || new Date().toISOString().split('T')[0],
    valid_to: data?.valid_to || '',
  });

  const [parameters, setParameters] = useState<YieldParameter[]>(initializeParameters());

  const createMutation = useCreateYieldStandard();
  const updateMutation = useUpdateYieldStandard();

  const addParameter = (productKey: string) => {
    const product = AVAILABLE_PRODUCTS.find(p => p.key === productKey);
    if (product && !parameters.find(p => p.name === productKey)) {
      setParameters([...parameters, { name: productKey, min: '', max: '', unit: '%' }]);
    }
  };

  const removeParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const updateParameter = (index: number, field: keyof YieldParameter, value: string) => {
    const newParameters = [...parameters];
    newParameters[index] = { ...newParameters[index], [field]: value };
    setParameters(newParameters);
  };

  const getAvailableProducts = () => {
    const usedProducts = parameters.map(p => p.name);
    return AVAILABLE_PRODUCTS.filter(product => !usedProducts.includes(product.key));
  };

  const getProductLabel = (productKey: string) => {
    const product = AVAILABLE_PRODUCTS.find(p => p.key === productKey);
    return product ? product.label : productKey;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Construire l'objet parameters
    const parametersObj: Record<string, any> = {};
    parameters.forEach(param => {
      if (param.name) {
        parametersObj[param.name] = {
          min: param.min ? parseFloat(param.min) : null,
          max: param.max ? parseFloat(param.max) : null,
          unit: param.unit
        };
      }
    });

    const submitData = {
      standard_name: formData.standard_name,
      description: formData.description,
      parameters: parametersObj,
      valid_from: formData.valid_from,
      valid_to: formData.valid_to || null,
    };

    try {
      if (data?.id) {
        await updateMutation.mutateAsync({ ...submitData, id: data.id });
        toast.success('Norme de rendement mise à jour avec succès');
      } else {
        await createMutation.mutateAsync(submitData);
        toast.success('Norme de rendement créée avec succès');
      }
      onSuccess?.();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{data ? 'Modifier' : 'Ajouter'} une norme de rendement</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="standard_name">Nom de la norme</Label>
              <Input
                id="standard_name"
                value={formData.standard_name}
                onChange={(e) => setFormData({ ...formData, standard_name: e.target.value })}
                required
                placeholder="Ex: Norme Rendements 2024"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description de la norme..."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="valid_from">Valide à partir de</Label>
              <Input
                id="valid_from"
                type="date"
                value={formData.valid_from}
                onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="valid_to">Valide jusqu'à</Label>
              <Input
                id="valid_to"
                type="date"
                value={formData.valid_to}
                onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Paramètres de rendement</h3>
              <div className="flex gap-2 flex-wrap">
                {getAvailableProducts().map((product) => (
                  <Button
                    key={product.key}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addParameter(product.key)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    {product.label}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-3">
              {parameters.map((parameter, index) => (
                <div key={index} className="grid grid-cols-5 gap-2 items-end p-4 border rounded-lg">
                  <div>
                    <Label>Produit</Label>
                    <div className="font-medium text-sm text-gray-700 p-2 bg-gray-50 rounded">
                      {getProductLabel(parameter.name)}
                    </div>
                  </div>
                  <div>
                    <Label>Min (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={parameter.min}
                      onChange={(e) => updateParameter(index, 'min', e.target.value)}
                      placeholder="2"
                    />
                  </div>
                  <div>
                    <Label>Max (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={parameter.max}
                      onChange={(e) => updateParameter(index, 'max', e.target.value)}
                      placeholder="5"
                    />
                  </div>
                  <div>
                    <Label>Unité</Label>
                    <Input
                      value={parameter.unit}
                      onChange={(e) => updateParameter(index, 'unit', e.target.value)}
                      placeholder="%"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeParameter(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {parameters.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Aucun paramètre ajouté. Cliquez sur un produit ci-dessus pour ajouter des limites.
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {data ? 'Mettre à jour' : 'Créer'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
