
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useShutdownStartupData } from '@/hooks/useShutdownStartupData';
import { AdvancedMetricsChart } from '@/components/charts/AdvancedMetricsChart';
import { Calendar, BarChart3, Clock, Activity, Filter, TrendingUp, AlertTriangle } from 'lucide-react';
import { chartColorSchemes } from '@/config/chartConfigs';

export function ShutdownStartupSynthesis() {
  const { data: shutdownData } = useShutdownStartupData();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const [selectedEventType, setSelectedEventType] = useState<string>('all');
  const [selectedImpact, setSelectedImpact] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Filtrage des données
  const filteredData = shutdownData?.filter(event => {
    const eventDate = new Date(event.start_time);
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    const dateMatch = eventDate >= start && eventDate <= end;
    const unitMatch = selectedUnit === 'all' || event.unit_name === selectedUnit;
    const typeMatch = selectedEventType === 'all' || event.event_type === selectedEventType;
    const impactMatch = selectedImpact === 'all' || event.impact_level === selectedImpact;
    const statusMatch = selectedStatus === 'all' || event.status === selectedStatus;
    
    return dateMatch && unitMatch && typeMatch && impactMatch && statusMatch;
  }) || [];

  // Obtenir les options uniques pour les filtres
  const uniqueUnits = [...new Set(shutdownData?.map(event => event.unit_name) || [])];
  const uniqueEventTypes = [...new Set(shutdownData?.map(event => event.event_type) || [])];
  const uniqueImpacts = [...new Set(shutdownData?.map(event => event.impact_level).filter(Boolean) || [])];
  const uniqueStatuses = [...new Set(shutdownData?.map(event => event.status) || [])];

  const resetFilters = () => {
    setSelectedUnit('all');
    setSelectedEventType('all');
    setSelectedImpact('all');
    setSelectedStatus('all');
  };

  // Calculs des métriques
  const shutdownEvents = filteredData.filter(event => 
    ['shutdown', 'planned_shutdown', 'emergency_shutdown'].includes(event.event_type)
  );
  
  const startupEvents = filteredData.filter(event => 
    event.event_type === 'startup'
  );

  const emergencyShutdowns = filteredData.filter(event => 
    event.event_type === 'emergency_shutdown'
  );

  const plannedShutdowns = filteredData.filter(event => 
    event.event_type === 'planned_shutdown'
  );

  // Calcul des heures d'arrêt par unité
  const shutdownHoursByUnit = filteredData.reduce((acc, event) => {
    if (event.duration_hours && ['shutdown', 'planned_shutdown', 'emergency_shutdown'].includes(event.event_type)) {
      acc[event.unit_name] = (acc[event.unit_name] || 0) + event.duration_hours;
    }
    return acc;
  }, {} as Record<string, number>);

  // Calcul des métriques avancées
  const totalShutdownHours = Object.values(shutdownHoursByUnit).reduce((sum, hours) => sum + hours, 0);
  const averageShutdownDuration = shutdownEvents.length > 0 
    ? shutdownEvents.reduce((sum, event) => sum + (event.duration_hours || 0), 0) / shutdownEvents.length 
    : 0;

  const criticalEvents = filteredData.filter(event => event.impact_level === 'critical');
  const ongoingEvents = filteredData.filter(event => event.status === 'ongoing');

  // Données pour les graphiques
  const chartData = filteredData.map(event => ({
    ...event,
    date: new Date(event.start_time).toLocaleDateString('fr-FR'),
    duration: event.duration_hours || 0
  }));

  // Données pour le graphique de répartition par type
  const eventTypeData = uniqueEventTypes.map(type => ({
    type: type,
    count: filteredData.filter(event => event.event_type === type).length,
    totalHours: filteredData
      .filter(event => event.event_type === type)
      .reduce((sum, event) => sum + (event.duration_hours || 0), 0)
  }));

  // Données pour l'évolution temporelle
  const timeSeriesData = filteredData.reduce((acc, event) => {
    const date = new Date(event.start_time).toLocaleDateString('fr-FR');
    if (!acc[date]) {
      acc[date] = { date, events: 0, hours: 0 };
    }
    acc[date].events++;
    acc[date].hours += event.duration_hours || 0;
    return acc;
  }, {} as Record<string, any>);

  const timeSeriesArray = Object.values(timeSeriesData);

  return (
    <div className="space-y-6">
      {/* Filtres avancés */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtres avancés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 items-end">
            <div>
              <Label htmlFor="startDate">Date début</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">Date fin</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Unité</Label>
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les unités</SelectItem>
                  {uniqueUnits.map(unit => (
                    <SelectItem key={unit} value={unit}>
                      {unit.replace('_', ' ').toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Type d'événement</Label>
              <Select value={selectedEventType} onValueChange={setSelectedEventType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {uniqueEventTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'startup' ? 'Démarrage' : 
                       type === 'shutdown' ? 'Arrêt' :
                       type === 'planned_shutdown' ? 'Arrêt planifié' :
                       type === 'emergency_shutdown' ? 'Arrêt d\'urgence' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Impact</Label>
              <Select value={selectedImpact} onValueChange={setSelectedImpact}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les impacts</SelectItem>
                  {uniqueImpacts.map(impact => (
                    <SelectItem key={impact} value={impact}>
                      {impact === 'low' ? 'Faible' :
                       impact === 'medium' ? 'Moyen' :
                       impact === 'high' ? 'Élevé' :
                       impact === 'critical' ? 'Critique' : impact}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Statut</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {uniqueStatuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status === 'planned' ? 'Planifié' :
                       status === 'ongoing' ? 'En cours' :
                       status === 'completed' ? 'Terminé' :
                       status === 'cancelled' ? 'Annulé' : status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button onClick={resetFilters} variant="outline" className="w-full">
                Réinitialiser
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métriques principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium">Total événements</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{filteredData.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium">Arrêts</span>
            </div>
            <div className="text-2xl font-bold text-red-600">{shutdownEvents.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium">Démarrages</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{startupEvents.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium">Total heures</span>
            </div>
            <div className="text-2xl font-bold text-orange-600">{totalShutdownHours.toFixed(1)}h</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Durée moyenne</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">{averageShutdownDuration.toFixed(1)}h</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-700" />
              <span className="text-sm font-medium">Événements critiques</span>
            </div>
            <div className="text-2xl font-bold text-red-700">{criticalEvents.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Évolution temporelle des événements */}
        <AdvancedMetricsChart
          data={timeSeriesArray}
          title="Évolution temporelle des événements"
          xAxisKey="date"
          yAxisKey="events"
          chartType="line"
          colorScheme={chartColorSchemes.primary}
        />

        {/* Répartition par type d'événement */}
        <AdvancedMetricsChart
          data={eventTypeData}
          title="Répartition par type d'événement"
          xAxisKey="type"
          yAxisKey="count"
          chartType="bar"
          colorScheme={chartColorSchemes.mixed}
        />
      </div>

      {/* Graphique des durées par unité */}
      <AdvancedMetricsChart
        data={chartData}
        title="Durée des événements par unité"
        xAxisKey="start_time"
        yAxisKey="duration"
        groupByKey="unit_name"
        chartType="bar"
        colorScheme={chartColorSchemes.tertiary}
      />

      {/* Détails avancés */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Détail par unité */}
        <Card>
          <CardHeader>
            <CardTitle>Heures d'arrêt par unité</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(shutdownHoursByUnit).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(shutdownHoursByUnit)
                  .sort(([,a], [,b]) => b - a)
                  .map(([unit, hours]) => (
                  <div key={unit} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <span className="font-medium capitalize">{unit.replace('_', ' ')}</span>
                      <div className="text-sm text-gray-500">
                        {filteredData.filter(e => e.unit_name === unit && ['shutdown', 'planned_shutdown', 'emergency_shutdown'].includes(e.event_type)).length} événements
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-orange-100">
                      {hours.toFixed(1)} heures
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Aucune donnée d'arrêt pour la période sélectionnée
              </p>
            )}
          </CardContent>
        </Card>

        {/* Répartition détaillée par type */}
        <Card>
          <CardHeader>
            <CardTitle>Analyse détaillée par type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {eventTypeData.map(item => {
                const percentage = filteredData.length > 0 ? (item.count / filteredData.length * 100).toFixed(1) : '0';
                const avgDuration = item.count > 0 ? (item.totalHours / item.count).toFixed(1) : '0';
                
                return (
                  <div key={item.type} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">
                        {item.type === 'startup' ? 'Démarrages' : 
                         item.type === 'shutdown' ? 'Arrêts' :
                         item.type === 'planned_shutdown' ? 'Arrêts planifiés' :
                         item.type === 'emergency_shutdown' ? 'Arrêts d\'urgence' : item.type}
                      </span>
                      <Badge variant="outline">
                        {item.count} ({percentage}%)
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>Total heures: {item.totalHours.toFixed(1)}h</div>
                      <div>Durée moyenne: {avgDuration}h</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Événements en cours */}
      {ongoingEvents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-yellow-500" />
              Événements en cours ({ongoingEvents.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ongoingEvents.map(event => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div>
                    <span className="font-medium capitalize">{event.unit_name.replace('_', ' ')}</span>
                    <div className="text-sm text-gray-600">
                      {event.event_type === 'startup' ? 'Démarrage' : 
                       event.event_type === 'shutdown' ? 'Arrêt' :
                       event.event_type === 'planned_shutdown' ? 'Arrêt planifié' :
                       event.event_type === 'emergency_shutdown' ? 'Arrêt d\'urgence' : event.event_type}
                      {' - '}
                      Débuté le {new Date(event.start_time).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  <Badge className="bg-yellow-500">En cours</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
