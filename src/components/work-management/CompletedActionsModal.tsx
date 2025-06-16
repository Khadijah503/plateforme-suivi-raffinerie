
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { useWorkManagementData } from '@/hooks/useWorkManagementData';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

interface CompletedActionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompletedActionsModal({ open, onOpenChange }: CompletedActionsModalProps) {
  const { data: workData } = useWorkManagementData();

  // Filtrer les actions réalisées (100% de réalisation)
  const completedActions = workData?.filter(item => item.realization_percentage === 100) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Actions réalisées ({completedActions.length})
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {completedActions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Aucune action réalisée pour le moment.</p>
            </div>
          ) : (
            completedActions.map((action) => (
              <Card key={action.id} className="border-l-4 border-l-green-500">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">{action.planned_action}</CardTitle>
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Réalisé à 100%
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium">TAG Équipement:</span>
                      <p>{action.tag_equipment}</p>
                    </div>
                    <div>
                      <span className="font-medium">Type:</span>
                      <p>{action.equipment_type}</p>
                    </div>
                    <div>
                      <span className="font-medium">Localisation:</span>
                      <p>{action.location}</p>
                    </div>
                    <div>
                      <span className="font-medium">Responsable:</span>
                      <p>{action.responsible}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Date de création:</span>
                      <p>{format(parseISO(action.date), 'dd/MM/yyyy', { locale: fr })}</p>
                    </div>
                    <div>
                      <span className="font-medium">Délai prévu:</span>
                      <p>{format(parseISO(action.date_estimate), 'dd/MM/yyyy', { locale: fr })}</p>
                    </div>
                    <div>
                      <span className="font-medium">Date de réalisation:</span>
                      <p className="text-green-600">
                        {action.updated_at ? format(parseISO(action.updated_at), 'dd/MM/yyyy', { locale: fr }) : 'Non renseignée'}
                      </p>
                    </div>
                  </div>

                  {action.comments && (
                    <div>
                      <span className="font-medium text-sm">Commentaires:</span>
                      <p className="text-sm text-gray-600">{action.comments}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
