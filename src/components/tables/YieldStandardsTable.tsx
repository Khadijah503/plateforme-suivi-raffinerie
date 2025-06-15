
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { YieldStandardForm } from '@/components/forms/YieldStandardForm';
import { useYieldStandards, useDeleteYieldStandard } from '@/hooks/useYieldStandards';
import { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';

export function YieldStandardsTable() {
  const { data: yieldStandards, isLoading } = useYieldStandards();
  const { mutate: deleteStandard } = useDeleteYieldStandard();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingData, setEditingData] = useState<Tables<'yield_standards'> | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette norme ?')) {
      deleteStandard(id, {
        onSuccess: () => {
          toast.success('Norme supprimée avec succès');
        },
        onError: (error) => {
          console.error('Erreur suppression norme:', error);
          toast.error('Erreur lors de la suppression');
        },
      });
    }
  };

  const isExpired = (validTo: string | null) => {
    if (!validTo) return false;
    return new Date(validTo) < new Date();
  };

  const isExpiringSoon = (validTo: string | null) => {
    if (!validTo) return false;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(validTo) <= thirtyDaysFromNow && new Date(validTo) >= new Date();
  };

  const getParameterCount = (standard: Tables<'yield_standards'>) => {
    if (standard.parameters && typeof standard.parameters === 'object') {
      return Object.keys(standard.parameters).length;
    }
    return 0;
  };

  // Trier les normes : actives d'abord (plus récentes en premier), puis expirées
  const sortedStandards = yieldStandards?.sort((a, b) => {
    const aExpired = isExpired(a.valid_to);
    const bExpired = isExpired(b.valid_to);
    
    // Si l'une est expirée et l'autre non, prioriser la non-expirée
    if (aExpired && !bExpired) return 1;
    if (!aExpired && bExpired) return -1;
    
    // Si les deux ont le même statut, trier par date de création (plus récente en premier)
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });

  if (isLoading) {
    return <div>Chargement des normes de rendement...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Normes de Rendement</CardTitle>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                <Calendar className="w-4 h-4 mr-2" />
                {showCalendar ? 'Tableau' : 'Calendrier'}
              </Button>
              <Button onClick={() => {
                setEditingData(null);
                setIsFormOpen(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter norme
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {showCalendar ? (
            <div className="text-center py-8 text-gray-500">
              Vue calendrier à implémenter
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Statut</TableHead>
                    <TableHead>Nom de la norme</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Paramètres</TableHead>
                    <TableHead>Validité</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedStandards?.map((standard) => {
                    const parametersList = standard.parameters && typeof standard.parameters === 'object' 
                      ? Object.entries(standard.parameters).map(([key, value]) => {
                          const param = value as { min?: number; max?: number; unit?: string };
                          return `${key}: ${param.min || 0}-${param.max || 0}${param.unit || '%'}`;
                        }).join(', ')
                      : 'Aucun paramètre défini';

                    return (
                      <TableRow key={standard.id}>
                        <TableCell>
                          {isExpired(standard.valid_to) ? (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Expirée
                            </Badge>
                          ) : isExpiringSoon(standard.valid_to) ? (
                            <Badge variant="secondary" className="bg-orange-100 text-orange-800 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Expire bientôt
                            </Badge>
                          ) : (
                            <Badge variant="default" className="bg-green-100 text-green-800 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Active
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{standard.standard_name}</TableCell>
                        <TableCell>{standard.description || '-'}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">
                              {getParameterCount(standard)} paramètre{getParameterCount(standard) > 1 ? 's' : ''}
                            </Badge>
                            <div className="text-sm text-gray-600 max-w-md truncate" title={parametersList}>
                              {parametersList}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>Du: {standard.valid_from ? new Date(standard.valid_from).toLocaleDateString('fr-FR') : '-'}</div>
                            <div>Au: {standard.valid_to ? new Date(standard.valid_to).toLocaleDateString('fr-FR') : 'Indéfini'}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingData(standard);
                                setIsFormOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(standard.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto">
          <YieldStandardForm
            data={editingData}
            onSuccess={() => {
              setIsFormOpen(false);
              setEditingData(null);
            }}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingData(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
