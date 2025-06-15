
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { WaterTreatmentForm } from '@/components/forms/WaterTreatmentForm';

interface WaterTreatmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

export function WaterTreatmentModal({ isOpen, onClose, editData }: WaterTreatmentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {editData ? 'Modifier' : 'Ajouter'} - Traitement des Eaux
          </DialogTitle>
        </DialogHeader>
        <WaterTreatmentForm 
          onSuccess={onClose}
          initialData={editData}
        />
      </DialogContent>
    </Dialog>
  );
}
