
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EquipmentTable } from '@/components/tables/EquipmentTable';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { useCurrentAvailabilityStatus } from '@/hooks/useEquipmentAvailability';
import { Wrench, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

export function EquipmentDashboard() {
  const { data: equipmentData, isLoading } = useEquipmentRegistry();
  const { data: availabilityData } = useCurrentAvailabilityStatus();

  if (isLoading) {
    return <div>Chargement des données d'équipements...</div>;
  }

  const totalEquipment = equipmentData?.length || 0;
  const availableEquipment = equipmentData?.filter(eq => eq.is_available).length || 0;
  const unavailableEquipment = totalEquipment - availableEquipment;

  const operationalRate = totalEquipment > 0 ? 
    ((availableEquipment / totalEquipment) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Wrench className="w-6 h-6 text-purple-600" />
        <h1 className="text-2xl font-bold">Gestion des Équipements</h1>
      </div>

      {/* Métriques clés */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Taux de Disponibilité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{operationalRate}%</div>
            <div className="text-sm text-gray-600">
              {availableEquipment} / {totalEquipment} équipements
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500" />
              Indisponibles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{unavailableEquipment}</div>
            <div className="text-sm text-gray-600">équipements</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Total Équipements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totalEquipment}</div>
            <div className="text-sm text-gray-600">dans le registre</div>
          </CardContent>
        </Card>
      </div>

      {/* Alertes équipements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Équipements Indisponibles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {equipmentData?.filter(eq => !eq.is_available).map(equipment => (
              <div key={equipment.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <div className="font-medium">{equipment.equipment_name}</div>
                  <div className="text-sm text-gray-600">
                    {equipment.equipment_tag} - {equipment.location}
                  </div>
                </div>
                <Badge variant="destructive">
                  Indisponible
                </Badge>
              </div>
            )) || (
              <div className="text-center py-4 text-gray-500">
                Tous les équipements sont disponibles
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tableau des équipements */}
      <EquipmentTable />
    </div>
  );
}
