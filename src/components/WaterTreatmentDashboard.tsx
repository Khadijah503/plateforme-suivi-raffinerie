
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWaterTreatmentData } from "@/hooks/useWaterTreatmentData";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Droplets } from "lucide-react";

export function WaterTreatmentDashboard() {
  const { data: waterData } = useWaterTreatmentData();

  const circulationData = waterData?.filter(item => item.equipment_type === 'circulation') || [];
  const chaudiereData = waterData?.filter(item => item.equipment_type === 'chaudiere') || [];

  const getStatusColor = (value: number | null, min?: number, max?: number) => {
    if (value === null) return "secondary";
    if (min && value < min) return "destructive";
    if (max && value > max) return "destructive";
    return "default";
  };

  const renderParameterCard = (title: string, value: number | null, unit: string, min?: number, max?: number) => (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold">
            {value !== null ? value.toFixed(2) : '--'}
          </span>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusColor(value, min, max)}>
              {getStatusColor(value, min, max) === "destructive" ? (
                <AlertTriangle className="w-3 h-3 mr-1" />
              ) : (
                <CheckCircle className="w-3 h-3 mr-1" />
              )}
              {getStatusColor(value, min, max) === "destructive" ? "Hors spec" : "Conforme"}
            </Badge>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {unit} {min && max ? `(${min}-${max})` : max ? `(max: ${max})` : min ? `(min: ${min})` : ''}
        </p>
      </CardContent>
    </Card>
  );

  const latestCirculation = circulationData[0];
  const latestChaudiere = chaudiereData[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Droplets className="w-6 h-6 text-blue-500" />
        <h2 className="text-2xl font-bold">Traitement des Eaux</h2>
      </div>

      {/* Eau de refroidissement */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Eau de refroidissement</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {latestCirculation && (
            <>
              {renderParameterCard("pH", latestCirculation.ph_level, "", 8.1, 8.3)}
              {renderParameterCard("TA", latestCirculation.ta_level, "°F", 20, 40)}
              {renderParameterCard("TAC", latestCirculation.tac_level, "°F", 40, 70)}
              {renderParameterCard("COND", latestCirculation.cond_level, "µs/cm", undefined, 1500)}
              {renderParameterCard("TH", latestCirculation.th_level, "mg/l", undefined, 0.2)}
              {renderParameterCard("SiO2", latestCirculation.sio2_level, "mg/l", undefined, 150)}
              {renderParameterCard("Chlore libre", latestCirculation.chlore_libre, "mg/l", undefined, 0.2)}
            </>
          )}
        </div>
      </div>

      {/* Chaudières */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Chaudières/Générateurs de vapeur</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {latestChaudiere && (
            <>
              {renderParameterCard("pH", latestChaudiere.ph_level, "", 10.5, 12)}
              {renderParameterCard("TA", latestChaudiere.ta_level, "°F", 30, 60)}
              {renderParameterCard("TAC", latestChaudiere.tac_level, "°F", 60, 120)}
              {renderParameterCard("COND", latestChaudiere.cond_level, "µs/cm", undefined, 5000)}
              {renderParameterCard("SiO2", latestChaudiere.sio2_level, "mg/l", 20, 40)}
              {renderParameterCard("Phosphates", latestChaudiere.phosphates, "mg/l", 30, 60)}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
