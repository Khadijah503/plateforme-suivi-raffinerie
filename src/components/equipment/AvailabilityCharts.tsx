
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingUp, BarChart3, Filter, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useEquipmentAvailability } from '@/hooks/useEquipmentAvailability';
import { useState, useMemo } from 'react';
import { format, parseISO, subDays, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';

export function AvailabilityCharts() {
  const { data: equipmentRegistry } = useEquipmentRegistry();
  const { data: availabilityLogs } = useEquipmentAvailability();

  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [equipmentTypeFilter, setEquipmentTypeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<number>(30); // days

  // Filter data based on selected filters
  const filteredEquipment = useMemo(() => {
    if (!equipmentRegistry) return [];
    
    return equipmentRegistry.filter(eq => {
      const matchesLocation = locationFilter === 'all' || eq.location === locationFilter;
      const matchesType = equipmentTypeFilter === 'all' || eq.equipment_type === equipmentTypeFilter;
      
      return matchesLocation && matchesType;
    });
  }, [equipmentRegistry, locationFilter, equipmentTypeFilter]);

  // Calculate availability trends over time
  const availabilityTrendData = useMemo(() => {
    if (!availabilityLogs || !filteredEquipment.length) return [];
    
    const cutoffDate = subDays(new Date(), dateRange);
    const relevantLogs = availabilityLogs.filter(log => 
      isAfter(parseISO(log.changed_at), cutoffDate) &&
      filteredEquipment.some(eq => eq.equipment_tag === log.equipment_tag)
    );

    // Group by date and calculate daily availability rate
    const dailyData: Record<string, { date: string; available: number; total: number }> = {};
    
    relevantLogs.forEach(log => {
      const date = format(parseISO(log.changed_at), 'yyyy-MM-dd');
      if (!dailyData[date]) {
        dailyData[date] = { date, available: 0, total: 0 };
      }
      dailyData[date].total++;
      if (log.availability_status) {
        dailyData[date].available++;
      }
    });

    return Object.values(dailyData)
      .map(d => ({
        date: format(parseISO(d.date), 'dd/MM', { locale: fr }),
        availabilityRate: d.total > 0 ? (d.available / d.total) * 100 : 100
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [availabilityLogs, filteredEquipment, dateRange]);

  // Events distribution by type (simulation depuis que les vraies tables ne sont pas accessibles)
  const eventsDistributionData = useMemo(() => {
    if (!availabilityLogs || !filteredEquipment.length) return [];
    
    const cutoffDate = subDays(new Date(), dateRange);
    const relevantEvents = availabilityLogs.filter(event => 
      isAfter(parseISO(event.changed_at), cutoffDate) &&
      filteredEquipment.some(eq => eq.equipment_tag === event.equipment_tag)
    );

    // Simulate event types based on availability status
    const distribution = relevantEvents.reduce((acc, event) => {
      const eventType = event.availability_status ? 'maintenance' : 'failure';
      acc[eventType] = (acc[eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];
    
    return Object.entries(distribution).map(([type, count], index) => ({
      name: type,
      value: count,
      color: colors[index % colors.length]
    }));
  }, [availabilityLogs, filteredEquipment, dateRange]);

  // Get unique locations and types for filters
  const locations = [...new Set(equipmentRegistry?.map(eq => eq.location) || [])];
  const equipmentTypes = [...new Set(equipmentRegistry?.map(eq => eq.equipment_type) || [])];

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-500" />
            Filtres et Analyse
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Localisation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les localisations</SelectItem>
                {locations.map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={equipmentTypeFilter} onValueChange={setEquipmentTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type d'équipement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {equipmentTypes.map(type => (
                  <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={dateRange.toString()} onValueChange={(value) => setDateRange(parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 derniers jours</SelectItem>
                <SelectItem value="30">30 derniers jours</SelectItem>
                <SelectItem value="90">90 derniers jours</SelectItem>
                <SelectItem value="365">1 an</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Exporter
            </Button>

            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {filteredEquipment.length} équipements
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendance de disponibilité */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Tendance de Disponibilité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={availabilityTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  formatter={(value: number) => [`${value.toFixed(1)}%`, 'Taux de disponibilité']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="availabilityRate" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  name="Taux de disponibilité (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution des événements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-orange-500" />
              Répartition des Événements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={eventsDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {eventsDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Statistiques détaillées */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Statistiques des Équipements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            Les données de performance détaillées seront disponibles une fois que les métriques auront été collectées.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
