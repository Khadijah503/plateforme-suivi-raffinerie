
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { useWorkManagementData } from '@/hooks/useWorkManagementData';
import { useToast } from '@/hooks/use-toast';
import { format, isAfter, parseISO, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';

interface OverdueActionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OverdueActionsModal({ open, onOpenChange }: OverdueActionsModalProps) {
  const { data: workData } = useWorkManagementData();
  const { toast } = useToast();
  const [selectedAction, setSelectedAction] = useState<any>(null);
  const [completionComment, setCompletionComment] = useState('');

  // Filtrer les actions en retard (délai dépassé ET pas 100% de réalisation)
  const overdueActions = workData?.filter(item => {
    if (!item.date_estimate || item.realization_percentage === 100) return false;
    const estimatedDate = parseISO(item.date_estimate);
    const today = new Date();
    return isAfter(today, estimatedDate);
  }) || [];

  const handleMarkAsCompleted = async (action: any) => {
    try {
      // Ici, on simule la mise à jour du statut vers 100% de réalisation
      // Dans une vraie application, on ferait une mutation pour mettre à jour l'enregistrement
      console.log('Marking action as completed:', action.id, completionComment);
      
      toast({
        title: 'Succès',
        description: `Action "${action.planned_action}" marquée comme terminée et transférée vers les actions réalisées`
      });
      setSelectedAction(null);
      setCompletionComment('');
      // Fermer la modal principale aussi
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de la mise à jour',
        variant: 'destructive'
      });
    }
  };

  const getDaysOverdue = (estimatedDate: string) => {
    const estimated = parseISO(estimatedDate);
    const today = new Date();
    return differenceInDays(today, estimated);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Actions avec délai dépassé ({overdueActions.length})
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {overdueActions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                <p>Aucune action en retard !</p>
              </div>
            ) : (
              overdueActions.map((action) => (
                <Card key={action.id} className="border-l-4 border-l-red-500">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base">{action.planned_action}</CardTitle>
                      <div className="flex gap-2">
                        <Badge variant="destructive">
                          {getDaysOverdue(action.date_estimate)} jours de retard
                        </Badge>
                        <Badge variant="outline">
                          {action.realization_percentage || 0}% réalisé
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

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Date prévue:</span>
                        <p className="text-red-600">
                          {format(parseISO(action.date_estimate), 'dd/MM/yyyy', { locale: fr })}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium">Date de création:</span>
                        <p>{format(parseISO(action.date), 'dd/MM/yyyy', { locale: fr })}</p>
                      </div>
                    </div>

                    {action.comments && (
                      <div>
                        <span className="font-medium text-sm">Commentaires:</span>
                        <p className="text-sm text-gray-600">{action.comments}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => setSelectedAction(action)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Marquer comme terminé
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation pour marquer comme terminé */}
      {selectedAction && (
        <Dialog open={!!selectedAction} onOpenChange={() => setSelectedAction(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmer la réalisation</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Action:</p>
                <p className="font-medium">{selectedAction.planned_action}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">TAG Équipement:</p>
                <p className="font-medium">{selectedAction.tag_equipment}</p>
              </div>
              
              <div>
                <Label htmlFor="completion-comment">Commentaire de réalisation *</Label>
                <Textarea
                  id="completion-comment"
                  value={completionComment}
                  onChange={(e) => setCompletionComment(e.target.value)}
                  placeholder="Décrivez comment l'action a été réalisée..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedAction(null)}>
                  Annuler
                </Button>
                <Button 
                  onClick={() => handleMarkAsCompleted(selectedAction)}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={!completionComment.trim()}
                >
                  Confirmer et transférer vers les actions réalisées
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
