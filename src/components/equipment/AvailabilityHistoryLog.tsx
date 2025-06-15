
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Clock, ArrowUpDown } from 'lucide-react';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { AdvancedDataTable } from '@/components/tables/AdvancedDataTable';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function AvailabilityHistoryLog() {
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');
  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityLogs } = useEquipmentAvailability();

  const filteredLogs = availabilityLogs?.filter(log => 
    selectedEquipment === 'all' || log.equipment_tag === selectedEquipment
  ) || [];

  const columns = [
    {
      key: 'equipment_tag',
      label: 'TAG Équipement',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => <span className="font-mono">{value}</span>
    },
    {
      key: 'availability_status',
      label: 'Statut',
      sortable: true,
      filterable: true,
      type: 'status' as const,
      render: (value: any) => (
        <Badge variant={value ? "default" : "destructive"} className={value ? "bg-green-500" : ""}>
          {value ? 'Remis en service' : 'Mis hors service'}
        </Badge>
      )
    },
    {
      key: 'changed_at',
      label: 'Date/Heure',
      sortable: true,
      filterable: true,
      type: 'date' as const,
      render: (value: any) => format(new Date(value), 'dd/MM/yyyy HH:mm', { locale: fr })
    },
    {
      key: 'reason',
      label: 'Motif',
      sortable: true,
      filterable: true,
      type: 'text' as const,
      render: (value: any) => value || '-'
    }
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Historique des Changements de Statut
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Sélectionner un équipement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les équipements</SelectItem>
                {equipmentRegistry?.map(equipment => (
                  <SelectItem key={equipment.id} value={equipment.equipment_tag}>
                    {equipment.equipment_tag} - {equipment.equipment_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <AdvancedDataTable
            data={filteredLogs}
            columns={columns}
            title="Historique de Disponibilité"
            enableSearch={true}
            enableFilters={true}
            enableExport={true}
            pageSize={10}
          />
        </CardContent>
      </Card>
    </div>
  );
}
