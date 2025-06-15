
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format, isWithinInterval, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';

export function EquipmentAnalyticsCharts() {
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date()
  });

  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityHistory } = useEquipmentAvailability();

  // Évolution du nombre d'équipements dans le temps
  const equipmentEvolutionData = useMemo(() => {
    if (!equipmentRegistry || !dateRange.from || !dateRange.to) return [];

    const filteredEquipment = equipmentRegistry.filter(eq => {
      if (!eq.created_at) return false;
      const equipmentDate = parseISO(eq.created_at);
      return isWithinInterval(equipmentDate, { start: dateRange.from!, end: dateRange.to! });
    });

    // Grouper par mois
    const monthlyData: Record<string, number> = {};
    
    filteredEquipment.forEach(eq => {
      const monthKey = format(parseISO(eq.created_at), 'MM/yyyy');
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    return Object.entries(monthlyData)
      .map(([month, count]) => ({
        mois: month,
        nombre_equipements: count
      }))
      .sort((a, b) => a.mois.localeCompare(b.mois));
  }, [equipmentRegistry, dateRange]);

  // Répartition des équipements par localisation
  const locationDistributionData = useMemo(() => {
    if (!equipmentRegistry) return [];

    const locationCount: Record<string, number> = {};
    
    equipmentRegistry.forEach(eq => {
      const location = eq.location || 'Non spécifié';
      locationCount[location] = (locationCount[location] || 0) + 1;
    });

    return Object.entries(locationCount)
      .map(([location, count]) => ({
        localisation: location,
        nombre_equipements: count
      }))
      .sort((a, b) => a.localisation.localeCompare(b.localisation));
  }, [equipmentRegistry]);

  // Répartition des équipements par type
  const typeDistributionData = useMemo(() => {
    if (!equipmentRegistry) return [];

    const typeCount: Record<string, number> = {};
    
    equipmentRegistry.forEach(eq => {
      const type = eq.equipment_type || 'Non spécifié';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    return Object.entries(typeCount)
      .map(([type, count]) => ({
        type: type,
        nombre_equipements: count
      }))
      .sort((a, b) => b.nombre_equipements - a.nombre_equipements);
  }, [equipmentRegistry]);

  // Évolution des changements de statut
  const statusChangesData = useMemo(() => {
    if (!availabilityHistory || !dateRange.from || !dateRange.to) return [];

    const filteredChanges = availabilityHistory.filter(change => {
      if (!change.changed_at) return false;
      const changeDate = parseISO(change.changed_at);
      return isWithinInterval(changeDate, { start: dateRange.from!, end: dateRange.to! });
    });

    // Grouper par jour
    const dailyChanges: Record<string, { arrêts: number; démarrages: number }> = {};
    
    filteredChanges.forEach(change => {
      const dayKey = format(parseISO(change.changed_at), 'dd/MM');
      if (!dailyChanges[dayKey]) {
        dailyChanges[dayKey] = { arrêts: 0, démarrages: 0 };
      }
      
      if (change.availability_status) {
        dailyChanges[dayKey].démarrages += 1;
      } else {
        dailyChanges[dayKey].arrêts += 1;
      }
    });

    return Object.entries(dailyChanges)
      .map(([day, counts]) => ({
        jour: day,
        ...counts
      }))
      .sort((a, b) => a.jour.localeCompare(b.jour));
  }, [availabilityHistory, dateRange]);

  return (
    <div className="space-y-6">
      {/* Sélecteur de plage de dates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Période d'analyse</span>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from ? format(dateRange.from, 'dd/MM/yyyy') : 'Date début'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.from}
                    onSelect={(date) => setDateRange(prev => ({ ...prev, from: date }))}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.to ? format(dateRange.to, 'dd/MM/yyyy') : 'Date fin'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.to}
                    onSelect={(date) => setDateRange(prev => ({ ...prev, to: date }))}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Évolution du nombre d'équipements */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution du nombre d'équipements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={equipmentEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="nombre_equipements" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  name="Nouveaux équipements"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Répartition des équipements par localisation */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition des équipements par localisation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationDistributionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="localisation" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="nombre_equipements" 
                  fill="#82ca9d"
                  name="Nombre d'équipements"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Répartition des équipements par type */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition des équipements par type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeDistributionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="nombre_equipements" 
                  fill="#8dd1e1"
                  name="Nombre d'équipements"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Évolution des changements de statut */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution des changements de statut</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={statusChangesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="jour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="arrêts" 
                  stroke="#ff7300" 
                  strokeWidth={2}
                  name="Arrêts"
                />
                <Line 
                  type="monotone" 
                  dataKey="démarrages" 
                  stroke="#00ff00" 
                  strokeWidth={2}
                  name="Démarrages"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
