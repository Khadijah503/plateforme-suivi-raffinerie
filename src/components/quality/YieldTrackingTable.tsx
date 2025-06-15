
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { YieldTrackingForm } from '@/components/forms/YieldTrackingForm';
import { useYieldTracking } from '@/hooks/useYieldTracking';
import { useYieldValidation } from '@/hooks/useYieldValidation';
import { Tables } from '@/integrations/supabase/types';

export function YieldTrackingTable() {
  const { data: yieldData, isLoading } = useYieldTracking();
  const { validateYieldParameter, getValidationColor } = useYieldValidation();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingData, setEditingData] = useState<Tables<'yield_tracking'> | null>(null);

  // Calculer les non-conformités pour un enregistrement
  const calculateNonConformities = (record: Tables<'yield_tracking'>) => {
    let count = 0;
    const products = [
      { field: 'butane_yield', value: record.butane_yield },
      { field: 'el_yield', value: record.el_yield },
      { field: 'naphta_yield', value: record.naphta_yield },
      { field: 'kero_yield', value: record.kero_yield },
      { field: 'got_yield', value: record.got_yield },
      { field: 'rsv_yield', value: record.rsv_yield }
    ];

    products.forEach(product => {
      if (validateYieldParameter(product.field, product.value, record.date_recorded).status === 'non_compliant') {
        count++;
      }
    });

    return count;
  };

  // Calculer les quantités en T/H et T/J pour chaque produit
  const calculateProductQuantities = (record: Tables<'yield_tracking'>, yieldValue: number | null) => {
    if (!yieldValue || !record.crude_processed_th) return { th: null, tj: null };
    
    const productTh = (record.crude_processed_th * yieldValue) / 100;
    const productTj = productTh * 24;
    
    return {
      th: productTh.toFixed(2),
      tj: productTj.toFixed(2)
    };
  };

  if (isLoading) {
    return <div>Chargement des données de rendement...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Suivi des Rendements</CardTitle>
          <Button onClick={() => {
            setEditingData(null);
            setIsFormOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter rendement
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Unité</TableHead>
                <TableHead>Brut Traité (T/H)</TableHead>
                <TableHead>Brut Traité (T/J)</TableHead>
                <TableHead>Butane (%)</TableHead>
                <TableHead>EL (%)</TableHead>
                <TableHead>Naphta (%)</TableHead>
                <TableHead>Kérosène (%)</TableHead>
                <TableHead>GOT (%)</TableHead>
                <TableHead>RSV (%)</TableHead>
                <TableHead>Total (%)</TableHead>
                <TableHead>Non-conformités</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {yieldData?.map((record) => {
                const nonConformities = calculateNonConformities(record);
                
                return (
                  <TableRow key={record.id}>
                    <TableCell>{new Date(record.date_recorded).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>{record.unit_name}</TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {record.crude_processed_th ? `${record.crude_processed_th} T/H` : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {record.crude_processed_tj ? `${record.crude_processed_tj} T/J` : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('butane_yield', record.butane_yield, record.date_recorded).status)}`}>
                          {record.butane_yield ? `${record.butane_yield}%` : '-'}
                        </span>
                        {record.butane_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.butane_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('el_yield', record.el_yield, record.date_recorded).status)}`}>
                          {record.el_yield ? `${record.el_yield}%` : '-'}
                        </span>
                        {record.el_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.el_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('naphta_yield', record.naphta_yield, record.date_recorded).status)}`}>
                          {record.naphta_yield ? `${record.naphta_yield}%` : '-'}
                        </span>
                        {record.naphta_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.naphta_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('kero_yield', record.kero_yield, record.date_recorded).status)}`}>
                          {record.kero_yield ? `${record.kero_yield}%` : '-'}
                        </span>
                        {record.kero_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.kero_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('got_yield', record.got_yield, record.date_recorded).status)}`}>
                          {record.got_yield ? `${record.got_yield}%` : '-'}
                        </span>
                        {record.got_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.got_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded border ${getValidationColor(validateYieldParameter('rsv_yield', record.rsv_yield, record.date_recorded).status)}`}>
                          {record.rsv_yield ? `${record.rsv_yield}%` : '-'}
                        </span>
                        {record.rsv_yield && record.crude_processed_th && (
                          <div className="text-xs text-gray-500">
                            {calculateProductQuantities(record, record.rsv_yield).th} T/H
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {record.total_yield ? `${record.total_yield}%` : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={nonConformities > 0 ? 'text-red-600 font-semibold' : ''}>
                        {nonConformities}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setEditingData(record);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl">
          <YieldTrackingForm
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
    </Card>
  );
}
