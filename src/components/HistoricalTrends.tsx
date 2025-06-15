
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEquipmentRegistry } from '@/hooks/useEquipmentRegistry';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function HistoricalTrends() {
  const { data: equipmentData, isLoading } = useEquipmentRegistry();

  if (isLoading) {
    return <div>Chargement des tendances...</div>;
  }

  // Données simulées pour les tendances
  const trendData = [
    { month: 'Jan', availability: 92 },
    { month: 'Fév', availability: 89 },
    { month: 'Mar', availability: 94 },
    { month: 'Avr', availability: 91 },
    { month: 'Mai', availability: 96 },
    { month: 'Jun', availability: 93 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tendances de Disponibilité</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="availability" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Répartition par Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {equipmentData?.reduce((acc, eq) => {
                acc[eq.equipment_type] = (acc[eq.equipment_type] || 0) + 1;
                return acc;
              }, {} as Record<string, number>) && 
                Object.entries(equipmentData.reduce((acc, eq) => {
                  acc[eq.equipment_type] = (acc[eq.equipment_type] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)).map(([type, count]) => (
                  <div key={type} className="flex justify-between">
                    <span className="capitalize">{type}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                ))
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Répartition par Localisation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {equipmentData?.reduce((acc, eq) => {
                acc[eq.location] = (acc[eq.location] || 0) + 1;
                return acc;
              }, {} as Record<string, number>) && 
                Object.entries(equipmentData.reduce((acc, eq) => {
                  acc[eq.location] = (acc[eq.location] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)).map(([location, count]) => (
                  <div key={location} className="flex justify-between">
                    <span>{location}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                ))
              }
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
