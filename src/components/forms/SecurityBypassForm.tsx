
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddSecurityBypass } from '@/hooks/useSecurityRegulationsData';
import { useToast } from '@/hooks/use-toast';

const securityBypassSchema = z.object({
  date: z.string().min(1, 'La date est requise'),
  time: z.string().min(1, 'L\'heure est requise'),
  author: z.string().min(1, 'L\'auteur est requis'),
  function_role: z.string().min(1, 'Le rôle est requis'),
  securities: z.string().min(1, 'Les sécurités sont requises'),
  reason: z.string().min(1, 'La raison est requise'),
  status: z.enum(['active', 'expired'])
});

type SecurityBypassFormData = z.infer<typeof securityBypassSchema>;

interface SecurityBypassFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export function SecurityBypassForm({ onSuccess, initialData }: SecurityBypassFormProps) {
  const { toast } = useToast();
  const addSecurityBypass = useAddSecurityBypass();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<SecurityBypassFormData>({
    resolver: zodResolver(securityBypassSchema),
    defaultValues: initialData ? {
      date: initialData.date,
      time: initialData.time,
      author: initialData.author,
      function_role: initialData.function_role,
      securities: initialData.securities,
      reason: initialData.reason,
      status: initialData.status
    } : {
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      status: 'active' as const
    }
  });

  const onSubmit = async (data: SecurityBypassFormData) => {
    try {
      // Ensure all required fields are present
      const completeData = {
        date: data.date,
        time: data.time,
        author: data.author,
        function_role: data.function_role,
        securities: data.securities,
        reason: data.reason,
        status: data.status
      };
      
      await addSecurityBypass.mutateAsync(completeData);
      toast({
        title: 'Succès',
        description: 'By-pass de sécurité ajouté avec succès'
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de l\'ajout du by-pass de sécurité',
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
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
          <Label htmlFor="time">Heure</Label>
          <Input
            id="time"
            type="time"
            {...register('time')}
          />
          {errors.time && <p className="text-red-500 text-sm">{errors.time.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="author">Auteur</Label>
          <Input
            id="author"
            {...register('author')}
            placeholder="Nom de l'auteur"
          />
          {errors.author && <p className="text-red-500 text-sm">{errors.author.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="function_role">Rôle/Fonction</Label>
          <Input
            id="function_role"
            {...register('function_role')}
            placeholder="Ex: Opérateur de quart"
          />
          {errors.function_role && <p className="text-red-500 text-sm">{errors.function_role.message}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="securities">Sécurités by-passées</Label>
        <Input
          id="securities"
          {...register('securities')}
          placeholder="Ex: PSV-101, PSV-102 - Soupapes de sécurité"
        />
        {errors.securities && <p className="text-red-500 text-sm">{errors.securities.message}</p>}
      </div>

      <div>
        <Label htmlFor="reason">Raison</Label>
        <Textarea
          id="reason"
          {...register('reason')}
          placeholder="Raison du by-pass"
        />
        {errors.reason && <p className="text-red-500 text-sm">{errors.reason.message}</p>}
      </div>

      <div>
        <Label htmlFor="status">Statut</Label>
        <Select 
          value={watch('status')} 
          onValueChange={(value) => setValue('status', value as 'active' | 'expired')}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Actif</SelectItem>
            <SelectItem value="expired">Expiré</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
