
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface OctaneSectionProps {
  formData: {
    octane_number: string;
  };
  setFormData: (data: any) => void;
}

export function OctaneSection({ formData, setFormData }: OctaneSectionProps) {
  return (
    <div>
      <Label htmlFor="octane_number">Nombre d'octane</Label>
      <Input
        id="octane_number"
        type="number"
        step="0.01"
        value={formData.octane_number}
        onChange={(e) => setFormData({ ...formData, octane_number: e.target.value })}
      />
    </div>
  );
}
