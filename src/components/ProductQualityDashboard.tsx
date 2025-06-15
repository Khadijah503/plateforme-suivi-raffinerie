
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProductQualityTable } from '@/components/tables/ProductQualityTable';
import { useProductQualityData } from '@/hooks/useProductQualityData';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

export function ProductQualityDashboard() {
  const { data: qualityData, isLoading } = useProductQualityData();

  if (isLoading) {
    return <div>Chargement des données de qualité...</div>;
  }

  const totalTests = qualityData?.length || 0;

  const recentTests = qualityData?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold">Qualité des Produits</h1>
      </div>

      {/* Métriques clés */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Tests Totaux
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalTests}</div>
            <div className="text-sm text-gray-600">tests enregistrés</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-blue-500" />
              Produits Testés
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {new Set(qualityData?.map(item => item.product_name)).size || 0}
            </div>
            <div className="text-sm text-gray-600">produits différents</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-yellow-500" />
              Tests Aujourd'hui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {qualityData?.filter(item => 
                new Date(item.test_date).toDateString() === new Date().toDateString()
              ).length || 0}
            </div>
            <div className="text-sm text-gray-600">analyses effectuées</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Cette Semaine</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {qualityData?.filter(item => {
                const testDate = new Date(item.test_date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return testDate >= weekAgo;
              }).length || 0}
            </div>
            <div className="text-sm text-gray-600">tests cette semaine</div>
          </CardContent>
        </Card>
      </div>

      {/* Tests récents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-green-500" />
            Tests Récents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentTests.map(test => (
              <div key={test.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">{test.product_name}</div>
                  <div className="text-sm text-gray-600">
                    Lot: {test.batch_number} - {new Date(test.test_date).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                <Badge variant="default" className="bg-blue-500">
                  Test effectué
                </Badge>
              </div>
            ))}
            {recentTests.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                Aucun test récent
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tableau des données de qualité */}
      <ProductQualityTable />
    </div>
  );
}
