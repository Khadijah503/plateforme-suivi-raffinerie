
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface WaterTreatmentAdvancedFiltersProps {
  selectedMetric: string;
  onMetricChange: (metric: string) => void;
  selectedEquipmentType: string;
  onEquipmentTypeChange: (type: string) => void;
  metrics: Array<{ key: string; label: string }>;
  chartData: any[];
}

// Définition des seuils par type d'équipement et paramètre
const parameterLimits = {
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

export function WaterTreatmentAdvancedFilters({
  selectedMetric,
  onMetricChange,
  selectedEquipmentType,
  onEquipmentTypeChange,
  metrics,
  chartData
}: WaterTreatmentAdvancedFiltersProps) {
  const getParameterLimits = (metric: string, equipmentType: string) => {
    if (equipmentType === 'all') return null;
    return parameterLimits[equipmentType as keyof typeof parameterLimits]?.[metric as keyof typeof parameterLimits.circulation];
  };

  const getCurrentLimits = () => {
    if (selectedEquipmentType === 'all') return null;
    return getParameterLimits(selectedMetric, selectedEquipmentType);
  };

  const limits = getCurrentLimits();

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Filtres avancés pour les graphiques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Type d'équipement</label>
              <Select value={selectedEquipmentType} onValueChange={onEquipmentTypeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les équipements</SelectItem>
                  <SelectItem value="circulation">Eau de refroidissement</SelectItem>
                  <SelectItem value="chaudiere">Chaudières-Générateurs de vapeur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Paramètre à visualiser</label>
              <Select value={selectedMetric} onValueChange={onMetricChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {metrics.map(metric => (
                    <SelectItem key={metric.key} value={metric.key}>{metric.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Évolution - {metrics.find(m => m.key === selectedMetric)?.label}
            {selectedEquipmentType !== "all" && (
              <span className="text-sm font-normal text-gray-600 ml-2">
                ({selectedEquipmentType === "circulation" ? "Eau de refroidissement" : "Chaudières-Générateurs de vapeur"})
              </span>
            )}
          </CardTitle>
          {limits && (
            <div className="text-sm text-gray-600">
              Seuils: {limits.min ? `Min: ${limits.min}` : ''} {limits.max ? `Max: ${limits.max}` : ''}
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                
                {/* Lignes de référence pour les seuils */}
                {limits?.min && (
                  <ReferenceLine 
                    y={limits.min} 
                    stroke="#ef4444" 
                    strokeDasharray="5 5" 
                    label={{ value: `Min: ${limits.min}`, position: "left" }}
                  />
                )}
                {limits?.max && (
                  <ReferenceLine 
                    y={limits.max} 
                    stroke="#ef4444" 
                    strokeDasharray="5 5" 
                    label={{ value: `Max: ${limits.max}`, position: "right" }}
                  />
                )}
                
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={(props) => {
                    if (!limits || props.payload?.value === null) return <circle {...props} fill="#10b981" />;
                    
                    const value = props.payload.value;
                    let color = "#10b981"; // Vert par défaut (conforme)
                    
                    // Vérification pour les paramètres avec minimum et maximum
                    if (limits.min && limits.max) {
                      if (value < limits.min || value > limits.max) {
                        color = "#ef4444"; // Rouge (non-conforme)
                      } else if (value < limits.min * 1.1 || value > limits.max * 0.9) {
                        color = "#f59e0b"; // Orange (attention)
                      }
                    }
                    // Vérification pour les paramètres avec seulement un minimum
                    else if (limits.min && !limits.max) {
                      if (value < limits.min) {
                        color = "#ef4444"; // Rouge (non-conforme)
                      } else if (value < limits.min * 1.1) {
                        color = "#f59e0b"; // Orange (attention)
                      }
                    }
                    // Vérification pour les paramètres avec seulement un maximum
                    else if (!limits.min && limits.max) {
                      if (value > limits.max) {
                        color = "#ef4444"; // Rouge (non-conforme)
                      } else if (value > limits.max * 0.9) {
                        color = "#f59e0b"; // Orange (attention)
                      }
                    }
                    
                    return <circle {...props} fill={color} />;
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
