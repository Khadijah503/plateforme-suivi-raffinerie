
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect } from 'react';
import { useCreateProductQualityData, useUpdateProductQualityData } from '@/hooks/useProductQualityData';
import { Tables } from '@/integrations/supabase/types';

type ProductQualityData = Tables<'product_quality_data'>;

interface ProductQualityModalProps {
  isOpen: boolean;
  onClose: () => void;
  productQuality?: ProductQualityData;
}

export function ProductQualityModal({ isOpen, onClose, productQuality }: ProductQualityModalProps) {
  const [formData, setFormData] = useState({
    product_name: '',
    batch_number: '',
    test_date: new Date().toISOString().split('T')[0],
    evaporation_95: '',
    tv_el: '',
    point_initial: '',
    point_final: '',
    tv_reformat: '',
    reformat_10: '',
    flash_kero: '',
    cristallisation: '',
    trouble: '',
    trouble_got: '',
    flash_got: '',
    cetane: '',
    viscosity: '',
    ecoulement_rsv: '',
    gasoil_disposition: ''
  });

  const createMutation = useCreateProductQualityData();
  const updateMutation = useUpdateProductQualityData();

  useEffect(() => {
    if (productQuality) {
      setFormData({
        product_name: productQuality.product_name,
        batch_number: productQuality.batch_number,
        test_date: new Date(productQuality.test_date).toISOString().split('T')[0],
        evaporation_95: productQuality.evaporation_95?.toString() || '',
        tv_el: productQuality.tv_el?.toString() || '',
        point_initial: productQuality.point_initial?.toString() || '',
        point_final: productQuality.point_final?.toString() || '',
        tv_reformat: productQuality.tv_reformat?.toString() || '',
        reformat_10: productQuality.reformat_10?.toString() || '',
        flash_kero: productQuality.flash_kero?.toString() || '',
        cristallisation: productQuality.cristallisation?.toString() || '',
        trouble: productQuality.trouble?.toString() || '',
        trouble_got: productQuality.trouble_got?.toString() || '',
        flash_got: productQuality.flash_got?.toString() || '',
        cetane: productQuality.cetane?.toString() || '',
        viscosity: productQuality.viscosity?.toString() || '',
        ecoulement_rsv: productQuality.ecoulement_rsv?.toString() || '',
        gasoil_disposition: productQuality.gasoil_disposition || ''
      });
    } else {
      setFormData({
        product_name: '',
        batch_number: '',
        test_date: new Date().toISOString().split('T')[0],
        evaporation_95: '',
        tv_el: '',
        point_initial: '',
        point_final: '',
        tv_reformat: '',
        reformat_10: '',
        flash_kero: '',
        cristallisation: '',
        trouble: '',
        trouble_got: '',
        flash_got: '',
        cetane: '',
        viscosity: '',
        ecoulement_rsv: '',
        gasoil_disposition: ''
      });
    }
  }, [productQuality, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSubmit = {
        product_name: formData.product_name,
        batch_number: formData.batch_number,
        test_date: new Date(formData.test_date).toISOString(),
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
        gasoil_disposition: formData.gasoil_disposition || null
      };

      if (productQuality) {
        await updateMutation.mutateAsync({
          id: productQuality.id,
          ...dataToSubmit
        });
      } else {
        await createMutation.mutateAsync(dataToSubmit);
      }
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {productQuality ? 'Modifier le test qualité' : 'Ajouter un test qualité'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product_name">Nom du produit</Label>
              <Input
                id="product_name"
                value={formData.product_name}
                onChange={(e) => setFormData({...formData, product_name: e.target.value})}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="batch_number">Numéro de lot</Label>
              <Input
                id="batch_number"
                value={formData.batch_number}
                onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="test_date">Date du test</Label>
            <Input
              id="test_date"
              type="date"
              value={formData.test_date}
              onChange={(e) => setFormData({...formData, test_date: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="evaporation_95">95% évaporation butane</Label>
              <Input
                id="evaporation_95"
                type="number"
                step="0.01"
                value={formData.evaporation_95}
                onChange={(e) => setFormData({...formData, evaporation_95: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="tv_el">TV EL</Label>
              <Input
                id="tv_el"
                type="number"
                step="0.01"
                value={formData.tv_el}
                onChange={(e) => setFormData({...formData, tv_el: e.target.value})}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="gasoil_disposition">Disposition Gasoil</Label>
            <Select 
              value={formData.gasoil_disposition} 
              onValueChange={(value) => setFormData({...formData, gasoil_disposition: value})}
            >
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

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {productQuality ? 'Modifier' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
