
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { EquipmentIncidentsTable } from './EquipmentIncidentsTable';
import { EquipmentIncidentForm } from './forms/EquipmentIncidentForm';

export function EquipmentIncidentsModule() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Incidents</h2>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingData(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Signaler un incident
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <EquipmentIncidentForm 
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
      </div>
      
      <EquipmentIncidentsTable 
        onEdit={(data) => {
          setEditingData(data);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
}
