
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddRegulationLoop, useUpdateRegulationLoop } from '@/hooks/useSecurityRegulationsData';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";

const regulationLoopSchema = z.object({
  date: z.string().min(1, 'La date est requise'),
  regulation: z.string().min(1, 'La régulation est requise'),
  unit: z.string().min(1, 'L\'unité est requise'),
  status: z.enum(['compliant', 'non_compliant'])
});

type RegulationLoopFormData = z.infer<typeof regulationLoopSchema>;

interface RegulationLoopFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function RegulationLoopForm({ onSuccess, initialData }: RegulationLoopFormProps) {
  const { toast } = useToast();
  const addRegulationLoop = useAddRegulationLoop();
  const updateRegulationLoop = useUpdateRegulationLoop();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<RegulationLoopFormData>({
    resolver: zodResolver(regulationLoopSchema),
    defaultValues: initialData ? {
      date: initialData.date,
      regulation: initialData.regulation,
      unit: initialData.unit,
      status: initialData.status
    } : {
      date: new Date().toISOString().split('T')[0],
      status: 'compliant' as const
    }
  });

  const onSubmit = async (data: RegulationLoopFormData) => {
    try {
      // Obtenir l'utilisateur courant pour le created_by (lors d'un ajout)
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData?.user?.id) {
        toast({
          title: "Erreur d'authentification",
          description: "Vous devez être connecté pour ajouter ou modifier une boucle de régulation.",
          variant: "destructive"
        });
        return;
      }
      if (initialData?.id) {
        // UPDATE
        await updateRegulationLoop.mutateAsync({ 
          id: initialData.id, 
          ...data,
          created_by: initialData.created_by // on ne le change pas
        });
        toast({
          title: 'Succès',
          description: 'Boucle de régulation modifiée avec succès'
        });
      } else {
        // AJOUT
        const completeData = {
          date: data.date,
          regulation: data.regulation,
          unit: data.unit,
          status: data.status,
          created_by: userData.user.id
        };
        await addRegulationLoop.mutateAsync(completeData);
        toast({
          title: 'Succès',
          description: 'Boucle de régulation ajoutée avec succès'
        });
      }
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: `Erreur lors de l'${initialData?.id ? 'édition' : 'ajout'} de la boucle de régulation`,
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          {...register('date')}
        />
        {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
      </div>

      <div>
        <Label htmlFor="regulation">Régulation</Label>
        <Input
          id="regulation"
          {...register('regulation')}
          placeholder="Ex: PIC-101 - Régulation pression colonne distillation"
        />
        {errors.regulation && <p className="text-red-500 text-sm">{errors.regulation.message}</p>}
      </div>

      <div>
        <Label htmlFor="unit">Unité</Label>
        <Input
          id="unit"
          {...register('unit')}
          placeholder="Ex: U-400 Distillation"
        />
        {errors.unit && <p className="text-red-500 text-sm">{errors.unit.message}</p>}
      </div>

      <div>
        <Label htmlFor="status">Statut</Label>
        <Select 
          value={watch('status')} 
          onValueChange={(value) => setValue('status', value as 'compliant' | 'non_compliant')}
        >
          <SelectTrigger>
            <SelectValue placeholder="Choisir un statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compliant">Bouclé</SelectItem>
            <SelectItem value="non_compliant">Non Bouclé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (initialData?.id ? 'Modification...' : 'Ajout...') : (initialData?.id ? 'Modifier' : 'Ajouter')}
        </Button>
      </div>
    </form>
  );
}
