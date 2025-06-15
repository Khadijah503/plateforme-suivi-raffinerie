
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';

export function EquipmentAvailabilityCalendar() {
  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityLogs } = useEquipmentAvailability();
  const [selectedEquipment, setSelectedEquipment] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());

  // Calculer les données pour l'équipement sélectionné
  const equipmentData = useMemo(() => {
    if (!selectedEquipment || !availabilityLogs) return null;

    const logs = availabilityLogs
      .filter(log => log.equipment_tag === selectedEquipment)
      .sort((a, b) => new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime());

    // Calculer les statistiques
    const downtimePeriods = [];
    let currentDowntimeStart = null;
    let totalDowntimeHours = 0;
    let totalEvents = logs.length;

    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      if (!log.availability_status && !currentDowntimeStart) {
        currentDowntimeStart = new Date(log.changed_at);
      } else if (log.availability_status && currentDowntimeStart) {
        const downtime = (new Date(log.changed_at).getTime() - currentDowntimeStart.getTime()) / (1000 * 60 * 60);
        totalDowntimeHours += downtime;
        downtimePeriods.push({
          start: currentDowntimeStart,
          end: new Date(log.changed_at),
          duration: downtime
        });
        currentDowntimeStart = null;
      }
    }

    // Si l'équipement est encore en panne
    if (currentDowntimeStart) {
      const downtime = (new Date().getTime() - currentDowntimeStart.getTime()) / (1000 * 60 * 60);
      totalDowntimeHours += downtime;
      downtimePeriods.push({
        start: currentDowntimeStart,
        end: new Date(),
        duration: downtime
      });
    }

    const avgDowntime = downtimePeriods.length > 0 ? totalDowntimeHours / downtimePeriods.length : 0;
    const availability = totalDowntimeHours > 0 ? ((24 * 30 - totalDowntimeHours) / (24 * 30)) * 100 : 100;

    return {
      logs,
      downtimePeriods,
      stats: {
        totalEvents,
        totalDowntimeHours,
        avgDowntime,
        availability,
        mtbf: downtimePeriods.length > 1 ? (24 * 30) / downtimePeriods.length : 0
      }
    };
  }, [selectedEquipment, availabilityLogs]);

  // Générer le calendrier pour le mois sélectionné
  const calendarDays = useMemo(() => {
    const start = startOfMonth(selectedMonth);
    const end = endOfMonth(selectedMonth);
    const days = eachDayOfInterval({ start, end });

    return days.map(day => {
      let status = 'available'; // Par défaut disponible
      let events = [];

      if (equipmentData) {
        // Trouver le statut pour ce jour
        const dayEvents = equipmentData.logs.filter(log => 
          isSameDay(parseISO(log.changed_at), day)
        );

        events = dayEvents;

        // Déterminer le statut à la fin de la journée
        for (const log of equipmentData.logs) {
          const logDate = parseISO(log.changed_at);
          if (logDate <= day) {
            status = log.availability_status ? 'available' : 'unavailable';
          } else {
            break;
          }
        }
      }

      return {
        date: day,
        status,
        events
      };
    });
  }, [selectedMonth, equipmentData]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 border-green-300';
      case 'unavailable': return 'bg-red-100 border-red-300';
      default: return 'bg-gray-100 border-gray-300';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge variant="default" className="bg-green-500">Disponible</Badge>;
      case 'unavailable': return <Badge variant="destructive">Indisponible</Badge>;
      default: return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un équipement" />
            </SelectTrigger>
            <SelectContent>
              {equipmentRegistry?.map(equipment => (
                <SelectItem key={equipment.id} value={equipment.equipment_tag}>
                  {equipment.equipment_tag} - {equipment.equipment_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Select 
            value={format(selectedMonth, 'yyyy-MM')} 
            onValueChange={(value) => setSelectedMonth(new Date(value + '-01'))}
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, i) => {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                const value = format(date, 'yyyy-MM');
                const label = format(date, 'MMMM yyyy', { locale: fr });
                return (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedEquipment && equipmentData && (
        <>
          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Disponibilité
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-green-600">
                  {equipmentData.stats.availability.toFixed(1)}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Temps d'arrêt total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-orange-600">
                  {equipmentData.stats.totalDowntimeHours.toFixed(1)}h
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  Durée moyenne d'arrêt
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-red-600">
                  {equipmentData.stats.avgDowntime.toFixed(1)}h
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  Événements totaux
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-blue-600">
                  {equipmentData.stats.totalEvents}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Calendrier */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Calendrier de Disponibilité - {format(selectedMonth, 'MMMM yyyy', { locale: fr })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                  <div key={day} className="text-center font-medium text-gray-600 p-2">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day, index) => (
                  <div
                    key={index}
                    className={`min-h-16 p-2 border rounded-lg ${getStatusColor(day.status)} ${
                      day.events.length > 0 ? 'ring-2 ring-blue-300' : ''
                    }`}
                  >
                    <div className="text-sm font-medium mb-1">
                      {format(day.date, 'd')}
                    </div>
                    
                    {day.events.length > 0 && (
                      <div className="space-y-1">
                        {day.events.map((event, eventIndex) => (
                          <div key={eventIndex} className="text-xs">
                            <div className="flex items-center gap-1">
                              {getStatusBadge(event.availability_status ? 'available' : 'unavailable')}
                            </div>
                            <div className="text-gray-600 mt-1 truncate" title={event.reason}>
                              {event.reason}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                  <span>Disponible</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                  <span>Indisponible</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-300 rounded"></div>
                  <span>Événement</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {selectedEquipment && !equipmentData && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">Aucune donnée de disponibilité pour cet équipement</p>
          </CardContent>
        </Card>
      )}

      {!selectedEquipment && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">Sélectionnez un équipement pour voir son calendrier de disponibilité</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
