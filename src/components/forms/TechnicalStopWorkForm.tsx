
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAddTechnicalStopWork } from '@/hooks/useTechnicalStopsData';
import { useToast } from '@/hooks/use-toast';

const technicalStopWorkSchema = z.object({
  commentaire: z.string().min(1, 'Le commentaire est requis'),
  date_debut: z.string().min(1, 'La date de début est requise'),
  delai: z.string().min(1, 'Le délai est requis'),
  demandeur: z.string().min(1, 'Le demandeur est requis'),
  duree_estimee: z.string().min(1, 'La durée estimée est requise'),
  responsable: z.string().min(1, 'Le responsable est requis'),
  service_realisation: z.string().min(1, 'Le service de réalisation est requis'),
  suivi_realisation: z.string().optional(),
  technical_stop_id: z.string().min(1, 'L\'ID d\'arrêt technique est requis')
});

type TechnicalStopWorkFormData = z.infer<typeof technicalStopWorkSchema>;

interface TechnicalStopWorkFormProps {
  onSuccess: () => void;
  technicalStopId: string;
  initialData?: any;
}

export function TechnicalStopWorkForm({ onSuccess, technicalStopId, initialData }: TechnicalStopWorkFormProps) {
  const { toast } = useToast();
  const addTechnicalStopWork = useAddTechnicalStopWork();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TechnicalStopWorkFormData>({
    resolver: zodResolver(technicalStopWorkSchema),
    defaultValues: initialData ? {
      commentaire: initialData.commentaire,
      date_debut: initialData.date_debut,
      delai: initialData.delai,
      demandeur: initialData.demandeur,
      duree_estimee: initialData.duree_estimee,
      responsable: initialData.responsable,
      service_realisation: initialData.service_realisation,
      suivi_realisation: initialData.suivi_realisation || '',
      technical_stop_id: initialData.technical_stop_id || technicalStopId
    } : {
      date_debut: new Date().toISOString().split('T')[0],
      technical_stop_id: technicalStopId,
      suivi_realisation: ''
    }
  });

  const onSubmit = async (data: TechnicalStopWorkFormData) => {
    try {
      // Ensure all required fields are present
      const completeData = {
        commentaire: data.commentaire,
        date_debut: data.date_debut,
        delai: data.delai,
        demandeur: data.demandeur,
        duree_estimee: data.duree_estimee,
        responsable: data.responsable,
        service_realisation: data.service_realisation,
        suivi_realisation: data.suivi_realisation || '',
        technical_stop_id: data.technical_stop_id
      };
      
      await addTechnicalStopWork.mutateAsync(completeData);
      toast({
        title: 'Succès',
        description: 'Travail d\'arrêt technique ajouté avec succès'
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de l\'ajout du travail d\'arrêt technique',
        variant: 'destructive'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register('technical_stop_id')} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="date_debut">Date de début</Label>
          <Input
            id="date_debut"
            type="date"
            {...register('date_debut')}
          />
          {errors.date_debut && <p className="text-red-500 text-sm">{errors.date_debut.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="delai">Délai</Label>
          <Input
            id="delai"
            {...register('delai')}
            placeholder="Ex: 2 semaines"
          />
          {errors.delai && <p className="text-red-500 text-sm">{errors.delai.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="demandeur">Demandeur</Label>
          <Input
            id="demandeur"
            {...register('demandeur')}
            placeholder="Nom du demandeur"
          />
          {errors.demandeur && <p className="text-red-500 text-sm">{errors.demandeur.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="duree_estimee">Durée estimée</Label>
          <Input
            id="duree_estimee"
            {...register('duree_estimee')}
            placeholder="Ex: 4 jours"
          />
          {errors.duree_estimee && <p className="text-red-500 text-sm">{errors.duree_estimee.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="responsable">Responsable</Label>
          <Input
            id="responsable"
            {...register('responsable')}
            placeholder="Nom du responsable"
          />
          {errors.responsable && <p className="text-red-500 text-sm">{errors.responsable.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="service_realisation">Service de réalisation</Label>
          <Input
            id="service_realisation"
            {...register('service_realisation')}
            placeholder="Ex: Maintenance"
          />
          {errors.service_realisation && <p className="text-red-500 text-sm">{errors.service_realisation.message}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="suivi_realisation">Suivi de réalisation (optionnel)</Label>
        <Input
          id="suivi_realisation"
          {...register('suivi_realisation')}
          placeholder="État de réalisation"
        />
      </div>

      <div>
        <Label htmlFor="commentaire">Commentaire</Label>
        <Textarea
          id="commentaire"
          {...register('commentaire')}
          placeholder="Commentaire sur le travail"
        />
        {errors.commentaire && <p className="text-red-500 text-sm">{errors.commentaire.message}</p>}
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Ajout...' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
