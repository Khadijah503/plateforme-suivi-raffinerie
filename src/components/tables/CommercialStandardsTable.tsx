
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, AlertTriangle, CheckCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useCommercialStandards, useDeleteCommercialStandard } from '@/hooks/useCommercialStandards';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MultiParameterStandardForm } from '@/components/forms/MultiParameterStandardForm';
import { ExportButtons } from '@/components/common/ExportButtons';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export function CommercialStandardsTable() {
  const { data: standards, isLoading } = useCommercialStandards();
  const { mutate: deleteStandard } = useDeleteCommercialStandard();
  const { toast } = useToast();
  const [editingStandard, setEditingStandard] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette norme ?')) {
      deleteStandard(id, {
        onSuccess: () => {
          toast({
            title: "Succès",
            description: "Norme supprimée avec succès",
          });
        },
        onError: (error) => {
          console.error('Erreur suppression norme:', error);
          toast({
            title: "Erreur",
            description: "Erreur lors de la suppression",
            variant: "destructive",
          });
        },
      });
    }
  };

  const handleEdit = (standard: any) => {
    setEditingStandard(standard);
    setIsEditDialogOpen(true);
  };

  const toggleRowExpansion = (standardId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(standardId)) {
      newExpanded.delete(standardId);
    } else {
      newExpanded.add(standardId);
    }
    setExpandedRows(newExpanded);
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

  const hasMultipleParameters = (standard: any) => {
    return standard.parameters && Object.keys(standard.parameters).length > 1;
  };

  const getParameterCount = (standard: any) => {
    if (standard.parameters && typeof standard.parameters === 'object') {
      return Object.keys(standard.parameters).length;
    }
    return 1; // Ancienne structure avec un seul paramètre
  };

  const exportColumns = [
    { key: 'product_name', label: 'Produit' },
    { key: 'parameter_name', label: 'Paramètre' },
    { key: 'min_value', label: 'Min' },
    { key: 'max_value', label: 'Max' },
    { key: 'unit', label: 'Unité' },
    { key: 'valid_from', label: 'Valide du' },
    { key: 'valid_to', label: 'Valide jusqu\'au' }
  ];

  if (isLoading) {
    return <div>Chargement des normes commerciales...</div>;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Normes Commerciales</h2>
        <ExportButtons
          data={standards || []}
          filename="Normes_Commerciales"
          columns={exportColumns}
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Produit</TableHead>
              <TableHead>Norme</TableHead>
              <TableHead>Paramètres</TableHead>
              <TableHead>Validité</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {standards?.map((standard) => (
              <>
                <TableRow key={standard.id}>
                  <TableCell>
                    {hasMultipleParameters(standard) && (
                      <Collapsible>
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleRowExpansion(standard.id)}
                          >
                            {expandedRows.has(standard.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                      </Collapsible>
                    )}
                  </TableCell>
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
                  <TableCell className="font-medium">{standard.product_name}</TableCell>
                  <TableCell>{standard.parameter_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getParameterCount(standard)} paramètre{getParameterCount(standard) > 1 ? 's' : ''}
                    </Badge>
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
                        onClick={() => handleEdit(standard)}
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
                
                {hasMultipleParameters(standard) && expandedRows.has(standard.id) && (
                  <TableRow>
                    <TableCell></TableCell>
                    <TableCell colSpan={6}>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium mb-3">Détails des paramètres:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {standard.parameters && typeof standard.parameters === 'object' && 
                            Object.entries(standard.parameters).map(([paramName, paramData]: [string, any]) => (
                              <div key={paramName} className="border rounded-lg p-3 bg-white">
                                <div className="font-medium capitalize mb-2">{paramName}</div>
                                <div className="text-sm space-y-1">
                                  {paramData.min !== null && paramData.min !== undefined && (
                                    <div>Min: <span className="font-mono">{paramData.min}</span></div>
                                  )}
                                  {paramData.max !== null && paramData.max !== undefined && (
                                    <div>Max: <span className="font-mono">{paramData.max}</span></div>
                                  )}
                                  {paramData.unit && (
                                    <div>Unité: <span className="text-gray-600">{paramData.unit}</span></div>
                                  )}
                                </div>
                              </div>
                            ))
                          }
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {editingStandard && (
            <MultiParameterStandardForm
              data={editingStandard}
              onSuccess={() => {
                setIsEditDialogOpen(false);
                setEditingStandard(null);
              }}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setEditingStandard(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
