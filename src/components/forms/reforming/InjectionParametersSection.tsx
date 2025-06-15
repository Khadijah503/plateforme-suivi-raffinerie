
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface InjectionParametersSectionProps {
  formData: {
    chlore_ppm: string;
    injection_dcp: string;
    injection_eau_ppm: string;
  };
  setFormData: (data: any) => void;
}

export function InjectionParametersSection({ formData, setFormData }: InjectionParametersSectionProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div>
        <Label htmlFor="chlore_ppm">Chlore (ppm)</Label>
        <Input
          id="chlore_ppm"
          type="number"
          step="0.01"
          value={formData.chlore_ppm}
          onChange={(e) => setFormData({ ...formData, chlore_ppm: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="injection_dcp">Injection DCP (l/h)</Label>
        <Input
          id="injection_dcp"
          type="number"
          step="0.01"
          value={formData.injection_dcp}
          onChange={(e) => setFormData({ ...formData, injection_dcp: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="injection_eau_ppm">Injection d'eau (ppm)</Label>
        <Input
          id="injection_eau_ppm"
          type="number"
          step="0.01"
          value={formData.injection_eau_ppm}
          onChange={(e) => setFormData({ ...formData, injection_eau_ppm: e.target.value })}
        />
      </div>
    </div>
  );
}
