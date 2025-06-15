
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tables } from '@/integrations/supabase/types';
import { useReformingParametersForm } from '@/hooks/useReformingParametersForm';
import { BasicParametersSection } from './reforming/BasicParametersSection';
import { HydrogenParametersSection } from './reforming/HydrogenParametersSection';
import { InjectionParametersSection } from './reforming/InjectionParametersSection';
import { OctaneSection } from './reforming/OctaneSection';

interface ReformingParametersFormProps {
  data?: Tables<'reforming_parameters'>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ReformingParametersForm({ data, onSuccess, onCancel }: ReformingParametersFormProps) {
  const {
    formData,
    setFormData,
    handleSubmit,
    totalCatalyst,
    isLoading,
  } = useReformingParametersForm({ data, onSuccess });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{data ? 'Modifier' : 'Ajouter'} des paramètres de reforming</CardTitle>
        {totalCatalyst > 0 && (
          <p className="text-sm text-muted-foreground">
            Charge catalyseur totale: {totalCatalyst} kg
          </p>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <BasicParametersSection formData={formData} setFormData={setFormData} />
          <HydrogenParametersSection formData={formData} setFormData={setFormData} />
          <InjectionParametersSection formData={formData} setFormData={setFormData} />
          <OctaneSection formData={formData} setFormData={setFormData} />

          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading}>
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
