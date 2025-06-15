
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateYieldTracking, useUpdateYieldTracking } from '@/hooks/useYieldTracking';
import { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';

interface YieldTrackingFormProps {
  data?: Tables<'yield_tracking'>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function YieldTrackingForm({ data, onSuccess, onCancel }: YieldTrackingFormProps) {
  const [formData, setFormData] = useState({
    date_recorded: data?.date_recorded || new Date().toISOString().split('T')[0],
    unit_name: data?.unit_name || '',
    crude_processed_th: data?.crude_processed_th?.toString() || '',
    crude_processed_tj: data?.crude_processed_tj?.toString() || '',
    butane_yield: data?.butane_yield?.toString() || '',
    el_yield: data?.el_yield?.toString() || '',
    naphta_yield: data?.naphta_yield?.toString() || '',
    kero_yield: data?.kero_yield?.toString() || '',
    got_yield: data?.got_yield?.toString() || '',
    rsv_yield: data?.rsv_yield?.toString() || '',
    total_yield: data?.total_yield?.toString() || '',
  });

  const createMutation = useCreateYieldTracking();
  const updateMutation = useUpdateYieldTracking();

  // Calculer automatiquement le tonnage T/J à partir de T/H
  const handleCrudeThChange = (value: string) => {
    setFormData(prev => {
      const thValue = parseFloat(value);
      const tjValue = thValue ? (thValue * 24).toString() : '';
      return {
        ...prev,
        crude_processed_th: value,
        crude_processed_tj: tjValue
      };
    });
  };

  // Calculer automatiquement le total des rendements
  const calculateTotalYield = () => {
    const yields = [
      parseFloat(formData.butane_yield) || 0,
      parseFloat(formData.el_yield) || 0,
      parseFloat(formData.naphta_yield) || 0,
      parseFloat(formData.kero_yield) || 0,
      parseFloat(formData.got_yield) || 0,
      parseFloat(formData.rsv_yield) || 0
    ];
    
    const total = yields.reduce((sum, value) => sum + value, 0);
    setFormData(prev => ({ ...prev, total_yield: total.toFixed(2) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      date_recorded: formData.date_recorded,
      unit_name: formData.unit_name,
      crude_processed_th: formData.crude_processed_th ? parseFloat(formData.crude_processed_th) : null,
      crude_processed_tj: formData.crude_processed_tj ? parseFloat(formData.crude_processed_tj) : null,
      butane_yield: formData.butane_yield ? parseFloat(formData.butane_yield) : null,
      el_yield: formData.el_yield ? parseFloat(formData.el_yield) : null,
      naphta_yield: formData.naphta_yield ? parseFloat(formData.naphta_yield) : null,
      kero_yield: formData.kero_yield ? parseFloat(formData.kero_yield) : null,
      got_yield: formData.got_yield ? parseFloat(formData.got_yield) : null,
      rsv_yield: formData.rsv_yield ? parseFloat(formData.rsv_yield) : null,
      total_yield: formData.total_yield ? parseFloat(formData.total_yield) : null,
    };

    try {
      if (data?.id) {
        await updateMutation.mutateAsync({ ...submitData, id: data.id });
        toast.success('Rendement mis à jour avec succès');
      } else {
        await createMutation.mutateAsync(submitData);
        toast.success('Rendement créé avec succès');
      }
      onSuccess?.();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{data ? 'Modifier' : 'Ajouter'} un suivi de rendement</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date_recorded">Date d'enregistrement</Label>
              <Input
                id="date_recorded"
                type="date"
                value={formData.date_recorded}
                onChange={(e) => setFormData({ ...formData, date_recorded: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="unit_name">Nom de l'unité</Label>
              <Input
                id="unit_name"
                value={formData.unit_name}
                onChange={(e) => setFormData({ ...formData, unit_name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Charge traitée</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="crude_processed_th">Brut traité (T/H)</Label>
                <Input
                  id="crude_processed_th"
                  type="number"
                  step="0.01"
                  value={formData.crude_processed_th}
                  onChange={(e) => handleCrudeThChange(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="crude_processed_tj">Brut traité (T/J) - Calculé</Label>
                <Input
                  id="crude_processed_tj"
                  type="number"
                  step="0.01"
                  value={formData.crude_processed_tj}
                  readOnly
                  className="bg-gray-100"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Rendements par produit (%)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="butane_yield">Butane (%)</Label>
                <Input
                  id="butane_yield"
                  type="number"
                  step="0.01"
                  value={formData.butane_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, butane_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="el_yield">Essence Légère (%)</Label>
                <Input
                  id="el_yield"
                  type="number"
                  step="0.01"
                  value={formData.el_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, el_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="naphta_yield">Naphta (%)</Label>
                <Input
                  id="naphta_yield"
                  type="number"
                  step="0.01"
                  value={formData.naphta_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, naphta_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="kero_yield">Kérosène (%)</Label>
                <Input
                  id="kero_yield"
                  type="number"
                  step="0.01"
                  value={formData.kero_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, kero_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="got_yield">GOT (%)</Label>
                <Input
                  id="got_yield"
                  type="number"
                  step="0.01"
                  value={formData.got_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, got_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="rsv_yield">RSV (%)</Label>
                <Input
                  id="rsv_yield"
                  type="number"
                  step="0.01"
                  value={formData.rsv_yield}
                  onChange={(e) => {
                    setFormData({ ...formData, rsv_yield: e.target.value });
                    setTimeout(calculateTotalYield, 100);
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="total_yield">Rendement Total (%) - Calculé</Label>
              <Input
                id="total_yield"
                type="number"
                step="0.01"
                value={formData.total_yield}
                readOnly
                className="bg-gray-100"
              />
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
