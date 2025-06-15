
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface BasicParametersSectionProps {
  formData: {
    date_recorded: string;
    charge_naphta: string;
    density_naphta: string;
    wshv: string;
    debit_gr: string;
  };
  setFormData: (data: any) => void;
}

export function BasicParametersSection({ formData, setFormData }: BasicParametersSectionProps) {
  return (
    <>
      <div>
        <Label htmlFor="date_recorded">Date</Label>
        <Input
          id="date_recorded"
          type="date"
          value={formData.date_recorded}
          onChange={(e) => setFormData({ ...formData, date_recorded: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="charge_naphta">Charge Naphta (t/h)</Label>
          <Input
            id="charge_naphta"
            type="number"
            step="0.01"
            value={formData.charge_naphta}
            onChange={(e) => setFormData({ ...formData, charge_naphta: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="density_naphta">Densité Naphta</Label>
          <Input
            id="density_naphta"
            type="number"
            step="0.0001"
            value={formData.density_naphta}
            onChange={(e) => setFormData({ ...formData, density_naphta: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="wshv">WSHV (h⁻¹) - Calculé automatiquement</Label>
          <Input
            id="wshv"
            type="number"
            step="0.0001"
            value={formData.wshv}
            readOnly
            className="bg-gray-50"
          />
        </div>
        <div>
          <Label htmlFor="debit_gr">Débit GR (t/h)</Label>
          <Input
            id="debit_gr"
            type="number"
            step="0.01"
            value={formData.debit_gr}
            onChange={(e) => setFormData({ ...formData, debit_gr: e.target.value })}
          />
        </div>
      </div>
    </>
  );
}
