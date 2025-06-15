
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useCreateCommercialStandard, useUpdateCommercialStandard } from '@/hooks/useCommercialStandards';

const commercialStandardSchema = z.object({
  product_name: z.string().min(1, "Le nom du produit est requis"),
  parameter_name: z.string().min(1, "Le nom du paramètre est requis"),
  min_value: z.number().optional(),
  max_value: z.number().optional(),
  unit: z.string().optional(),
  valid_from: z.string().optional(),
  valid_to: z.string().optional(),
});

type CommercialStandardFormValues = z.infer<typeof commercialStandardSchema>;

interface CommercialStandardFormProps {
  data?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

const PRODUCT_OPTIONS = [
  'Butane',
  'Essence Légère',
  'Naphta',
  'Kérosène',
  'GOT',
  'RSV',
  'Gasoil',
  'Fuel',
  'Total'
];

const PARAMETER_OPTIONS = [
  { value: 'densité', label: 'Densité', unit: 'kg/m³' },
  { value: 'viscosité', label: 'Viscosité', unit: 'cSt' },
  { value: 'soufre', label: 'Teneur en soufre', unit: 'ppm' },
  { value: 'octane', label: 'Indice d\'octane', unit: 'RON' },
  { value: 'cetane', label: 'Cétane', unit: '' },
  { value: 'rendement', label: 'Rendement', unit: '%' },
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

export function CommercialStandardForm({ data, onSuccess, onCancel }: CommercialStandardFormProps) {
  const { mutate: createStandard, isPending: isCreating } = useCreateCommercialStandard();
  const { mutate: updateStandard, isPending: isUpdating } = useUpdateCommercialStandard();

  const form = useForm<CommercialStandardFormValues>({
    resolver: zodResolver(commercialStandardSchema),
    defaultValues: {
      product_name: data?.product_name || '',
      parameter_name: data?.parameter_name || '',
      min_value: data?.min_value || undefined,
      max_value: data?.max_value || undefined,
      unit: data?.unit || '',
      valid_from: data?.valid_from || new Date().toISOString().split('T')[0],
      valid_to: data?.valid_to || '',
    },
  });

  const selectedParameter = PARAMETER_OPTIONS.find(p => p.value === form.watch('parameter_name'));

  const onSubmit = (values: CommercialStandardFormValues) => {
    const submitData = {
      product_name: values.product_name,
      parameter_name: values.parameter_name,
      min_value: values.min_value,
      max_value: values.max_value,
      unit: selectedParameter?.unit || values.unit,
      valid_from: values.valid_from,
      valid_to: values.valid_to,
    };

    if (data?.id) {
      updateStandard({
        id: data.id,
        ...submitData,
      }, {
        onSuccess: () => {
          toast.success('Norme commerciale mise à jour');
          onSuccess();
        },
        onError: (error) => {
          console.error('Erreur mise à jour norme:', error);
          toast.error('Erreur lors de la mise à jour');
        },
      });
    } else {
      createStandard(submitData, {
        onSuccess: () => {
          toast.success('Norme commerciale créée');
          onSuccess();
        },
        onError: (error) => {
          console.error('Erreur création norme:', error);
          toast.error('Erreur lors de la création');
        },
      });
    }
  };

  const isPending = isCreating || isUpdating;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
      <DialogHeader>
        <DialogTitle>
          {data ? 'Modifier la norme commerciale' : 'Ajouter une norme commerciale'}
        </DialogTitle>
      </DialogHeader>
      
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
        <Label htmlFor="parameter_name" className="text-right">Paramètre</Label>
        <div className="col-span-3">
          <Select 
            value={form.watch('parameter_name')} 
            onValueChange={(value) => form.setValue('parameter_name', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un paramètre" />
            </SelectTrigger>
            <SelectContent>
              {PARAMETER_OPTIONS.map(param => (
                <SelectItem key={param.value} value={param.value}>
                  {param.label} {param.unit && `(${param.unit})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="min_value" className="text-right">Valeur Min</Label>
        <Input
          id="min_value"
          type="number"
          step="0.01"
          {...form.register('min_value', { valueAsNumber: true })}
          className="col-span-3"
          placeholder="Limite minimale"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="max_value" className="text-right">Valeur Max</Label>
        <Input
          id="max_value"
          type="number"
          step="0.01"
          {...form.register('max_value', { valueAsNumber: true })}
          className="col-span-3"
          placeholder="Limite maximale"
        />
      </div>
      
      {selectedParameter && (
        <div className="grid grid-cols-4 items-center gap-4">
          <Label className="text-right">Unité</Label>
          <div className="col-span-3">
            <Input
              value={selectedParameter.unit}
              disabled
              className="bg-gray-100"
            />
          </div>
        </div>
      )}
      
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
      
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      </DialogFooter>
    </form>
  );
}
