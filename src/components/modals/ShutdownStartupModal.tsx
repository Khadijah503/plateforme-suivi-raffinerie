
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ShutdownStartupForm } from '@/components/forms/ShutdownStartupForm';

interface ShutdownStartupModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

export function ShutdownStartupModal({ isOpen, onClose, editData }: ShutdownStartupModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {editData ? 'Modifier' : 'Ajouter'} - Arrêt/Démarrage
          </DialogTitle>
        </DialogHeader>
        <ShutdownStartupForm 
          onSuccess={onClose}
          initialData={editData}
        />
      </DialogContent>
    </Dialog>
  );
}
