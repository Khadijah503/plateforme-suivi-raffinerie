
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateProductQualityData, useUpdateProductQualityData } from '@/hooks/useProductQualityData';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';

interface ProductQualityFormProps {
  data?: Tables<'product_quality_data'>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ProductQualityForm({ data, onSuccess, onCancel }: ProductQualityFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    product_name: data?.product_name || '',
    batch_number: data?.batch_number || '',
    test_date: data?.test_date ? new Date(data.test_date).toISOString().slice(0, 16) : '',
    // Paramètres Butane
    evaporation_95: data?.evaporation_95?.toString() || '',
    // Paramètres Essence Légère & Naphta
    tv_el: data?.tv_el?.toString() || '',
    point_initial: data?.point_initial?.toString() || '',
    point_final: data?.point_final?.toString() || '',
    tv_reformat: data?.tv_reformat?.toString() || '',
    reformat_10: data?.reformat_10?.toString() || '',
    // Paramètres Kérosène
    flash_kero: data?.flash_kero?.toString() || '',
    cristallisation: data?.cristallisation?.toString() || '',
    // Paramètres Gasoil Total (GOT)
    trouble: data?.trouble?.toString() || '',
    trouble_got: data?.trouble_got?.toString() || '',
    flash_got: data?.flash_got?.toString() || '',
    cetane: data?.cetane?.toString() || '',
    // Paramètres RSV
    viscosity: data?.viscosity?.toString() || '',
    ecoulement_rsv: data?.ecoulement_rsv?.toString() || '',
    gasoil_disposition: data?.gasoil_disposition || '',
  });

  const createMutation = useCreateProductQualityData();
  const updateMutation = useUpdateProductQualityData();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      product_name: formData.product_name,
      batch_number: formData.batch_number,
      test_date: formData.test_date,
      evaporation_95: formData.evaporation_95 ? parseFloat(formData.evaporation_95) : null,
      tv_el: formData.tv_el ? parseFloat(formData.tv_el) : null,
      point_initial: formData.point_initial ? parseFloat(formData.point_initial) : null,
      point_final: formData.point_final ? parseFloat(formData.point_final) : null,
      tv_reformat: formData.tv_reformat ? parseFloat(formData.tv_reformat) : null,
      reformat_10: formData.reformat_10 ? parseFloat(formData.reformat_10) : null,
      flash_kero: formData.flash_kero ? parseFloat(formData.flash_kero) : null,
      cristallisation: formData.cristallisation ? parseFloat(formData.cristallisation) : null,
      trouble: formData.trouble ? parseFloat(formData.trouble) : null,
      trouble_got: formData.trouble_got ? parseFloat(formData.trouble_got) : null,
      flash_got: formData.flash_got ? parseFloat(formData.flash_got) : null,
      cetane: formData.cetane ? parseFloat(formData.cetane) : null,
      viscosity: formData.viscosity ? parseFloat(formData.viscosity) : null,
      ecoulement_rsv: formData.ecoulement_rsv ? parseFloat(formData.ecoulement_rsv) : null,
      gasoil_disposition: formData.gasoil_disposition || null,
    };

    try {
      if (data?.id) {
        await updateMutation.mutateAsync({ ...submitData, id: data.id });
        toast({
          title: "Succès",
          description: "Données mises à jour avec succès",
        });
      } else {
        await createMutation.mutateAsync(submitData);
        toast({
          title: "Succès",
          description: "Données créées avec succès",
        });
      }
      onSuccess?.();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la sauvegarde",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{data ? 'Modifier' : 'Ajouter'} des données de qualité produit</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product_name">Nom du produit</Label>
              <Input
                id="product_name"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="batch_number">Numéro de lot</Label>
              <Input
                id="batch_number"
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="test_date">Date de test</Label>
            <Input
              id="test_date"
              type="datetime-local"
              value={formData.test_date}
              onChange={(e) => setFormData({ ...formData, test_date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Paramètres Butane</h3>
            <div>
              <Label htmlFor="evaporation_95">95% évaporation butane (max: +2)</Label>
              <Input
                id="evaporation_95"
                type="number"
                step="0.01"
                value={formData.evaporation_95}
                onChange={(e) => setFormData({ ...formData, evaporation_95: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Paramètres Essence Légère & Naphta</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tv_el">TV EL (max: 650)</Label>
                <Input
                  id="tv_el"
                  type="number"
                  step="0.01"
                  value={formData.tv_el}
                  onChange={(e) => setFormData({ ...formData, tv_el: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="point_initial">Point Initial Naphta (70-100°C)</Label>
                <Input
                  id="point_initial"
                  type="number"
                  step="0.01"
                  value={formData.point_initial}
                  onChange={(e) => setFormData({ ...formData, point_initial: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="point_final">Point Final Naphta (150-180°C)</Label>
                <Input
                  id="point_final"
                  type="number"
                  step="0.01"
                  value={formData.point_final}
                  onChange={(e) => setFormData({ ...formData, point_final: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="tv_reformat">TV reformat (max: 650)</Label>
                <Input
                  id="tv_reformat"
                  type="number"
                  step="0.01"
                  value={formData.tv_reformat}
                  onChange={(e) => setFormData({ ...formData, tv_reformat: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="reformat_10">10% reformat (max: 70)</Label>
              <Input
                id="reformat_10"
                type="number"
                step="0.01"
                value={formData.reformat_10}
                onChange={(e) => setFormData({ ...formData, reformat_10: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Paramètres Kérosène</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="flash_kero">Flash Kéro (min: 38)</Label>
                <Input
                  id="flash_kero"
                  type="number"
                  step="0.01"
                  value={formData.flash_kero}
                  onChange={(e) => setFormData({ ...formData, flash_kero: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="cristallisation">Cristallisation Kéro (max: -47°C)</Label>
                <Input
                  id="cristallisation"
                  type="number"
                  step="0.01"
                  value={formData.cristallisation}
                  onChange={(e) => setFormData({ ...formData, cristallisation: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Paramètres Gasoil Total (GOT)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="trouble">90% GOT (max: 380°C)</Label>
                <Input
                  id="trouble"
                  type="number"
                  step="0.01"
                  value={formData.trouble}
                  onChange={(e) => setFormData({ ...formData, trouble: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="trouble_got">Trouble GOT (max: +10)</Label>
                <Input
                  id="trouble_got"
                  type="number"
                  step="0.01"
                  value={formData.trouble_got}
                  onChange={(e) => setFormData({ ...formData, trouble_got: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="flash_got">Flash GOT (min: 85)</Label>
                <Input
                  id="flash_got"
                  type="number"
                  step="0.01"
                  value={formData.flash_got}
                  onChange={(e) => setFormData({ ...formData, flash_got: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="cetane">Cétane GOT (min: 47)</Label>
                <Input
                  id="cetane"
                  type="number"
                  step="0.01"
                  value={formData.cetane}
                  onChange={(e) => setFormData({ ...formData, cetane: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Paramètres RSV</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="viscosity">Viscosité RSV (350-380)</Label>
                <Input
                  id="viscosity"
                  type="number"
                  step="0.0001"
                  value={formData.viscosity}
                  onChange={(e) => setFormData({ ...formData, viscosity: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="ecoulement_rsv">Écoulement RSV (max: +30)</Label>
                <Input
                  id="ecoulement_rsv"
                  type="number"
                  step="0.01"
                  value={formData.ecoulement_rsv}
                  onChange={(e) => setFormData({ ...formData, ecoulement_rsv: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="gasoil_disposition">Disposition Gasoil</Label>
              <Select value={formData.gasoil_disposition} onValueChange={(value) => setFormData({ ...formData, gasoil_disposition: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner la disposition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entierement_rsv">Gasoil lourd entièrement dans le RSV</SelectItem>
                  <SelectItem value="partiellement_rsv">Gasoil lourd partiellement dans RSV</SelectItem>
                  <SelectItem value="entierement_mdp">Gasoil lourd entièrement vers MDP</SelectItem>
                </SelectContent>
              </Select>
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
