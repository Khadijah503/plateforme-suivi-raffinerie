
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';

export function AvailabilityMetrics() {
  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityLogs } = useEquipmentAvailability();

  const totalEquipment = equipmentRegistry?.length || 0;
  
  // Calculate availability metrics
  const getAvailabilityMetrics = () => {
    if (!availabilityLogs || !equipmentRegistry) return { availableCount: 0, rate: 0, avgDowntime: 0 };
    
    const latestStatus = availabilityLogs.reduce((acc, log) => {
      if (!acc[log.equipment_tag] || new Date(log.changed_at) > new Date(acc[log.equipment_tag].changed_at)) {
        acc[log.equipment_tag] = log;
      }
      return acc;
    }, {} as Record<string, typeof availabilityLogs[0]>);
    
    const equipmentTags = equipmentRegistry.map(eq => eq.equipment_tag);
    const equipmentStatuses = Object.values(latestStatus).filter(status => 
      equipmentTags.includes(status.equipment_tag)
    );
    
    const availableCount = equipmentStatuses.filter(status => status.availability_status).length;
    const rate = totalEquipment > 0 ? (availableCount / totalEquipment) * 100 : 100;
    
    // Calculate actual average downtime from logs
    const downtimeLogs = availabilityLogs.filter(log => !log.availability_status);
    const avgDowntime = downtimeLogs.length > 0 ? 
      downtimeLogs.reduce((sum, log) => {
        // Find next "available" log for this equipment
        const nextAvailableLog = availabilityLogs.find(nextLog => 
          nextLog.equipment_tag === log.equipment_tag && 
          nextLog.availability_status && 
          new Date(nextLog.changed_at) > new Date(log.changed_at)
        );
        
        if (nextAvailableLog) {
          const downtime = (new Date(nextAvailableLog.changed_at).getTime() - new Date(log.changed_at).getTime()) / (1000 * 60 * 60);
          return sum + downtime;
        }
        return sum;
      }, 0) / downtimeLogs.length : 0;
    
    return { availableCount, rate, avgDowntime };
  };

  const { availableCount, rate, avgDowntime } = getAvailabilityMetrics();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            Taux de Disponibilité
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{rate.toFixed(1)}%</div>
          <div className="text-sm text-gray-600">
            {availableCount} / {totalEquipment} équipements
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            Durée Moyenne d'Arrêt
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">{avgDowntime.toFixed(1)}h</div>
          <div className="text-sm text-gray-600">calculée sur historique</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            Équipements Total
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{totalEquipment}</div>
          <div className="text-sm text-gray-600">au total</div>
        </CardContent>
      </Card>
    </div>
  );
}
