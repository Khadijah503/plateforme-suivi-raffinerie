
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, TrendingDown } from 'lucide-react';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { differenceInHours, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function EquipmentDowntimeCalculator() {
  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityLogs } = useEquipmentAvailability();

  const calculateDowntime = () => {
    if (!availabilityLogs || !equipmentRegistry) return [];

    return equipmentRegistry.map(equipment => {
      const equipmentLogs = availabilityLogs
        .filter(log => log.equipment_tag === equipment.equipment_tag)
        .sort((a, b) => new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime());

      let totalDowntimeHours = 0;
      let currentDowntimeStart: Date | null = null;
      let isCurrentlyDown = false;

      // Calculate historical downtime
      for (let i = 0; i < equipmentLogs.length; i++) {
        const log = equipmentLogs[i];
        const logDate = new Date(log.changed_at);

        if (!log.availability_status) {
          // Equipment went down
          currentDowntimeStart = logDate;
          isCurrentlyDown = true;
        } else if (log.availability_status && currentDowntimeStart) {
          // Equipment came back up
          totalDowntimeHours += differenceInHours(logDate, currentDowntimeStart);
          currentDowntimeStart = null;
          isCurrentlyDown = false;
        }
      }

      // If equipment is currently down, add ongoing downtime
      if (isCurrentlyDown && currentDowntimeStart) {
        totalDowntimeHours += differenceInHours(new Date(), currentDowntimeStart);
      }

      // Get current status
      const latestLog = equipmentLogs[equipmentLogs.length - 1];
      const currentStatus = latestLog ? latestLog.availability_status : true;

      return {
        equipment,
        totalDowntimeHours,
        currentStatus,
        isCurrentlyDown,
        lastChangeDate: latestLog ? new Date(latestLog.changed_at) : null,
        currentDowntimeStart
      };
    });
  };

  const downtimeData = calculateDowntime();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-red-500" />
          Durée d'Indisponibilité par Équipement
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {downtimeData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucun équipement configuré
            </div>
          ) : (
            downtimeData.map(({ equipment, totalDowntimeHours, currentStatus, isCurrentlyDown, lastChangeDate, currentDowntimeStart }) => (
              <div key={equipment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-blue-600">{equipment.equipment_tag}</span>
                    <span className="text-gray-600">{equipment.equipment_name}</span>
                    <Badge variant={currentStatus ? "default" : "destructive"} className={currentStatus ? "bg-green-500" : ""}>
                      {currentStatus ? 'Disponible' : 'Indisponible'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span className="font-medium">Temps d'arrêt total:</span>
                      <span className="text-red-600 font-semibold">{totalDowntimeHours.toFixed(1)}h</span>
                    </div>
                    
                    {isCurrentlyDown && currentDowntimeStart && (
                      <div className="text-red-600">
                        <span className="font-medium">Arrêté depuis:</span> {format(currentDowntimeStart, 'dd/MM/yyyy à HH:mm', { locale: fr })}
                      </div>
                    )}
                    
                    {lastChangeDate && (
                      <div>
                        <span className="font-medium">Dernier changement:</span> {format(lastChangeDate, 'dd/MM/yyyy à HH:mm', { locale: fr })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
