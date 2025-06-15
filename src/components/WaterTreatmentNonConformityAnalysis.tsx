
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { useWaterTreatmentData } from "@/hooks/useWaterTreatmentData";
import { useWaterParameterLimits } from "@/hooks/useWaterParameterLimits";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, TrendingUp, Target, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WaterTreatmentNonConformityAnalysis() {
  const [analysisDateRange, setAnalysisDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });
  
  // Filtres par colonne
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [equipmentTypeFilter, setEquipmentTypeFilter] = useState('all');
  const [parameterFilter, setParameterFilter] = useState('all');
  const [showColumnFilters, setShowColumnFilters] = useState(false);

  const { data: waterData } = useWaterTreatmentData();
  const { data: limits } = useWaterParameterLimits();

  // Seuils prédéfinis selon les spécifications
  const predefinedLimits = {
    circulation: {
      ph_level: { min: 8.1, max: 8.3 },
      ta_level: { min: 20, max: 40 },
      tac_level: { min: 40, max: 70 },
      cond_level: { max: 1500 },
      th_level: { max: 0.2 },
      sio2_level: { max: 150 },
      chlore_libre: { max: 0.2 }
    },
    chaudiere: {
      ph_level: { min: 10.5, max: 12 },
      ta_level: { min: 30, max: 60 },
      tac_level: { min: 60, max: 120 },
      cond_level: { max: 5000 },
      sio2_level: { min: 20, max: 40 },
      phosphates: { min: 30, max: 60 }
    }
  };

  const getParameterStatus = (value: number | null, parameterName: string, equipmentType: string) => {
    if (!value) return 'normal';
    
    const limit = predefinedLimits[equipmentType as keyof typeof predefinedLimits]?.[parameterName as keyof typeof predefinedLimits.circulation];
    
    if (!limit) return 'normal';
    
    if (limit.min && value < limit.min) return 'critical';
    if (limit.max && value > limit.max) return 'critical';
    
    return 'normal';
  };

  // Obtenir les valeurs uniques pour les filtres
  const getUniqueEquipments = () => {
    if (!waterData) return [];
    return [...new Set(waterData.map(item => item.equipment_name))];
  };

  const analyzeNonConformities = () => {
    if (!waterData) return { total: 0, byEquipment: [], byParameter: [], trend: [] };

    let filteredData = waterData.filter(item => {
      const itemDate = new Date(item.timestamp);
      const dateInRange = itemDate >= analysisDateRange.start && itemDate <= analysisDateRange.end;
      
      const equipmentMatch = equipmentFilter === 'all' || item.equipment_name === equipmentFilter;
      const typeMatch = equipmentTypeFilter === 'all' || item.equipment_type === equipmentTypeFilter;
      
      return dateInRange && equipmentMatch && typeMatch;
    });

    const parameters = ['ph_level', 'ta_level', 'tac_level', 'cond_level', 'th_level', 'sio2_level', 'chlore_libre', 'phosphates'];
    
    let totalNonConformities = 0;
    const byEquipment = { circulation: 0, chaudiere: 0 };
    const byParameter: Record<string, number> = {};
    const dailyTrend: Record<string, number> = {};

    filteredData.forEach(item => {
      const date = new Date(item.timestamp).toLocaleDateString('fr-FR');
      if (!dailyTrend[date]) dailyTrend[date] = 0;

      parameters.forEach(param => {
        const value = item[param];
        if (value !== null) {
          const status = getParameterStatus(value, param, item.equipment_type);
          if (status === 'critical') {
            // Filtre par paramètre
            if (parameterFilter === 'all' || param === parameterFilter) {
              totalNonConformities++;
              byEquipment[item.equipment_type as 'circulation' | 'chaudiere']++;
              byParameter[param] = (byParameter[param] || 0) + 1;
              dailyTrend[date]++;
            }
          }
        }
      });
    });

    const equipmentData = [
      { name: 'Eau de refroidissement', value: byEquipment.circulation, color: '#3b82f6' },
      { name: 'Chaudières-Générateurs de vapeur', value: byEquipment.chaudiere, color: '#ef4444' }
    ];

    const parameterData = Object.entries(byParameter).map(([param, count]) => ({
      name: param.replace('_', ' ').toUpperCase(),
      value: count
    }));

    const trendData = Object.entries(dailyTrend)
      .sort(([a], [b]) => new Date(a.split('/').reverse().join('-')).getTime() - new Date(b.split('/').reverse().join('-')).getTime())
      .map(([date, count]) => ({ date, count }));

    return {
      total: totalNonConformities,
      byEquipment: equipmentData,
      byParameter: parameterData,
      trend: trendData
    };
  };

  const analysis = analyzeNonConformities();

  const handleAnalysisDateRangeChange = (startDate: Date, endDate: Date) => {
    setAnalysisDateRange({ start: startDate, end: endDate });
  };

  const resetFilters = () => {
    setEquipmentFilter('all');
    setEquipmentTypeFilter('all');
    setParameterFilter('all');
  };

  const parameters = [
    { key: 'ph_level', label: 'pH' },
    { key: 'ta_level', label: 'TA (°F)' },
    { key: 'tac_level', label: 'TAC (°F)' },
    { key: 'cond_level', label: 'Conductivité (µs/cm)' },
    { key: 'th_level', label: 'TH (mg/l)' },
    { key: 'sio2_level', label: 'SiO2 (mg/l)' },
    { key: 'chlore_libre', label: 'Chlore libre (mg/l)' },
    { key: 'phosphates', label: 'Phosphates (mg/l)' }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Analyse des Non-Conformités
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DateRangeFilter 
            onDateRangeChange={handleAnalysisDateRangeChange}
            title="Période d'analyse des non-conformités"
          />
          
          {/* Filtres par colonne */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowColumnFilters(!showColumnFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtres par colonne
            </Button>
            {(equipmentFilter !== 'all' || equipmentTypeFilter !== 'all' || parameterFilter !== 'all') && (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Réinitialiser
              </Button>
            )}
          </div>

          {showColumnFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
              <div>
                <label className="block text-sm font-medium mb-2">Équipement</label>
                <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les équipements</SelectItem>
                    {getUniqueEquipments().map(equipment => (
                      <SelectItem key={equipment} value={equipment}>{equipment}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Type d'équipement</label>
                <Select value={equipmentTypeFilter} onValueChange={setEquipmentTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="circulation">Eau de refroidissement</SelectItem>
                    <SelectItem value="chaudiere">Chaudières-Générateurs de vapeur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Paramètre</label>
                <Select value={parameterFilter} onValueChange={setParameterFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les paramètres</SelectItem>
                    {parameters.map(param => (
                      <SelectItem key={param.key} value={param.key}>{param.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Non-Conformités</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-red-600">{analysis.total}</span>
              <Badge variant={analysis.total > 10 ? "destructive" : analysis.total > 5 ? "secondary" : "default"}>
                {analysis.total > 10 ? "Critique" : analysis.total > 5 ? "Attention" : "Normal"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taux de Conformité</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-green-500" />
              <span className="text-2xl font-bold text-green-600">
                {waterData ? Math.round(((waterData.length * 8 - analysis.total) / (waterData.length * 8)) * 100) : 0}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-gray-600">Dernière semaine</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Non-Conformités par Type d'Équipement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analysis.byEquipment}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analysis.byEquipment.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {analysis.byEquipment.map((entry, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Non-Conformités par Paramètre</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis.byParameter}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Évolution des Non-Conformités</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analysis.trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
