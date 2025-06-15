
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface HydrogenParametersSectionProps {
  formData: {
    h2_percentage: string;
    h2_hc_ratio: string;
  };
  setFormData: (data: any) => void;
}

export function HydrogenParametersSection({ formData, setFormData }: HydrogenParametersSectionProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="h2_percentage">% H2</Label>
        <Input
          id="h2_percentage"
          type="number"
          step="0.01"
          value={formData.h2_percentage}
          onChange={(e) => setFormData({ ...formData, h2_percentage: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="h2_hc_ratio">H2/HC (mole/mole)</Label>
        <Input
          id="h2_hc_ratio"
          type="number"
          step="0.01"
          value={formData.h2_hc_ratio}
          onChange={(e) => setFormData({ ...formData, h2_hc_ratio: e.target.value })}
        />
      </div>
    </div>
  );
}
