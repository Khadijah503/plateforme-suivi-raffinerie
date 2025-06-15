
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useCreateCommercialStandard, useUpdateCommercialStandard } from '@/hooks/useCommercialStandards';

const PRODUCT_OPTIONS = [
  'Butane',
  'Essence Légère',
  'Naphta',
  'Kérosène',
  'GOT',
  'RSV',
  'Gasoil',
  'Fuel'
];

const PARAMETER_OPTIONS = [
  { value: 'densité', label: 'Densité', unit: 'kg/m³' },
  { value: 'viscosité', label: 'Viscosité', unit: 'cSt' },
  { value: 'soufre', label: 'Teneur en soufre', unit: 'ppm' },
  { value: 'octane', label: 'Indice d\'octane', unit: 'RON' },
  { value: 'cetane', label: 'Cétane', unit: '' },
  { value: '95_evaporation_butane', label: '95% évaporation butane', unit: '°C' },
  { value: 'tv_el', label: 'TV EL', unit: '°C' },
  { value: 'point_initial_naphta', label: 'Point Initial Naphta', unit: '°C' },
  { value: 'point_final_naphta', label: 'Point Final Naphta', unit: '°C' },
  { value: 'tv_reformat', label: 'TV reformat', unit: '°C' },
  { value: '10_reformat', label: '10% reformat', unit: '°C' },
  { value: 'flash_kero', label: 'Flash Kérosène', unit: '°C' },
  { value: 'cristallisation', label: 'Cristallisation', unit: '°C' },
  { value: '90_got', label: '90% GOT', unit: '°C' },
  { value: 'flash_got', label: 'Flash GOT', unit: '°C' },
  { value: 'ecoulement_rsv', label: 'Écoulement RSV', unit: '°C' }
];

const standardSchema = z.object({
  standard_name: z.string().min(1, "Le nom de la norme est requis"),
  product_name: z.string().min(1, "Le nom du produit est requis"),
  valid_from: z.string().optional(),
  valid_to: z.string().optional(),
});

type StandardFormValues = z.infer<typeof standardSchema>;

interface ParameterLimit {
  parameter: string;
  min_value?: number;
  max_value?: number;
  unit: string;
}

interface MultiParameterStandardFormProps {
  data?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function MultiParameterStandardForm({ data, onSuccess, onCancel }: MultiParameterStandardFormProps) {
  const { mutate: createStandard, isPending: isCreating } = useCreateCommercialStandard();
  const { mutate: updateStandard, isPending: isUpdating } = useUpdateCommercialStandard();
  const { toast } = useToast();
  const [parameters, setParameters] = useState<ParameterLimit[]>(
    data?.parameters ? Object.entries(data.parameters).map(([key, value]: [string, any]) => ({
      parameter: key,
      min_value: value.min,
      max_value: value.max,
      unit: value.unit || ''
    })) : []
  );

  const form = useForm<StandardFormValues>({
    resolver: zodResolver(standardSchema),
    defaultValues: {
      standard_name: data?.standard_name || '',
      product_name: data?.product_name || '',
      valid_from: data?.valid_from || new Date().toISOString().split('T')[0],
      valid_to: data?.valid_to || '',
    },
  });

  const addParameter = () => {
    setParameters([...parameters, { parameter: '', min_value: undefined, max_value: undefined, unit: '' }]);
  };

  const removeParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const updateParameter = (index: number, field: keyof ParameterLimit, value: any) => {
    const updated = [...parameters];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === 'parameter') {
      const paramOption = PARAMETER_OPTIONS.find(p => p.value === value);
      if (paramOption) {
        updated[index].unit = paramOption.unit;
      }
    }
    
    setParameters(updated);
  };

  const onSubmit = (values: StandardFormValues) => {
    if (parameters.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez ajouter au moins un paramètre",
        variant: "destructive",
      });
      return;
    }

    const parametersObject = parameters.reduce((acc, param) => {
      if (param.parameter) {
        acc[param.parameter] = {
          min: param.min_value,
          max: param.max_value,
          unit: param.unit
        };
      }
      return acc;
    }, {} as Record<string, any>);

    const submitData = {
      product_name: values.product_name,
      parameter_name: values.standard_name, // Utilise le nom de la norme comme nom de paramètre principal
      parameters: parametersObject,
      valid_from: values.valid_from,
      valid_to: values.valid_to,
    };

    if (data?.id) {
      updateStandard({
        id: data.id,
        ...submitData,
      }, {
        onSuccess: () => {
          toast({
            title: "Succès",
            description: "Norme commerciale mise à jour",
          });
          onSuccess();
        },
        onError: (error) => {
          console.error('Erreur mise à jour norme:', error);
          toast({
            title: "Erreur",
            description: "Erreur lors de la mise à jour",
            variant: "destructive",
          });
        },
      });
    } else {
      createStandard(submitData, {
        onSuccess: () => {
          toast({
            title: "Succès",
            description: "Norme commerciale créée",
          });
          onSuccess();
        },
        onError: (error) => {
          console.error('Erreur création norme:', error);
          toast({
            title: "Erreur",
            description: "Erreur lors de la création",
            variant: "destructive",
          });
        },
      });
    }
  };

  const isPending = isCreating || isUpdating;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 py-4">
      <DialogHeader>
        <DialogTitle>
          {data ? 'Modifier la norme commerciale' : 'Ajouter une norme commerciale'}
        </DialogTitle>
      </DialogHeader>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="standard_name" className="text-right">Nom de la norme</Label>
        <Input
          id="standard_name"
          {...form.register('standard_name')}
          className="col-span-3"
          placeholder="Ex: Norme Essence Q1 2024"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="product_name" className="text-right">Produit</Label>
        <div className="col-span-3">
          <Select 
            value={form.watch('product_name')} 
            onValueChange={(value) => form.setValue('product_name', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un produit" />
            </SelectTrigger>
            <SelectContent>
              {PRODUCT_OPTIONS.map(product => (
                <SelectItem key={product} value={product}>{product}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="valid_from" className="text-right">Valide du</Label>
        <Input
          id="valid_from"
          type="date"
          {...form.register('valid_from')}
          className="col-span-3"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="valid_to" className="text-right">Valide jusqu'au</Label>
        <Input
          id="valid_to"
          type="date"
          {...form.register('valid_to')}
          className="col-span-3"
          placeholder="Laisser vide pour indéfini"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Paramètres de la norme</CardTitle>
          <Button type="button" onClick={addParameter} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter paramètre
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {parameters.map((param, index) => (
            <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="flex-1">
                <Select
                  value={param.parameter}
                  onValueChange={(value) => updateParameter(index, 'parameter', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un paramètre" />
                  </SelectTrigger>
                  <SelectContent>
                    {PARAMETER_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label} {option.unit && `(${option.unit})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Min"
                  value={param.min_value || ''}
                  onChange={(e) => updateParameter(index, 'min_value', e.target.value ? parseFloat(e.target.value) : undefined)}
                />
              </div>
              
              <div className="flex-1">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Max"
                  value={param.max_value || ''}
                  onChange={(e) => updateParameter(index, 'max_value', e.target.value ? parseFloat(e.target.value) : undefined)}
                />
              </div>
              
              <div className="w-20">
                <Badge variant="outline">{param.unit}</Badge>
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
              Aucun paramètre ajouté. Cliquez sur "Ajouter paramètre" pour commencer.
            </div>
          )}
        </CardContent>
      </Card>
      
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      </DialogFooter>
    </form>
  );
}
