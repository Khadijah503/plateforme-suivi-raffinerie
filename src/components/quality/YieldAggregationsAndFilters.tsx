
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DateRangeFilter } from '@/components/DateRangeFilter';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download } from 'lucide-react';
import { useYieldTracking } from '@/hooks/useYieldTracking';
import { useYieldValidation } from '@/hooks/useYieldValidation';

export function YieldAggregationsAndFilters() {
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });

  const { data: yieldData, isLoading } = useYieldTracking();
  const { validateYieldParameter } = useYieldValidation();

  const filteredData = useMemo(() => {
    if (!yieldData) return [];
    
    return yieldData.filter(item => {
      const itemDate = new Date(item.date_recorded);
      return itemDate >= dateRange.start && itemDate <= dateRange.end;
    });
  }, [yieldData, dateRange]);

  const aggregatedStats = useMemo(() => {
    if (!filteredData.length) return {};
    
    const totalRecords = filteredData.length;
    
    // Calculer les moyennes pour chaque produit
    const avgYields = {
      butane: filteredData.reduce((sum, item) => sum + (item.butane_yield || 0), 0) / filteredData.filter(item => item.butane_yield !== null).length || 0,
      el: filteredData.reduce((sum, item) => sum + (item.el_yield || 0), 0) / filteredData.filter(item => item.el_yield !== null).length || 0,
      naphta: filteredData.reduce((sum, item) => sum + (item.naphta_yield || 0), 0) / filteredData.filter(item => item.naphta_yield !== null).length || 0,
      kero: filteredData.reduce((sum, item) => sum + (item.kero_yield || 0), 0) / filteredData.filter(item => item.kero_yield !== null).length || 0,
      got: filteredData.reduce((sum, item) => sum + (item.got_yield || 0), 0) / filteredData.filter(item => item.got_yield !== null).length || 0,
      rsv: filteredData.reduce((sum, item) => sum + (item.rsv_yield || 0), 0) / filteredData.filter(item => item.rsv_yield !== null).length || 0,
    };
    
    // Calculer les totaux de production
    const totalProductionTh = filteredData.reduce((sum, item) => sum + (item.crude_processed_th || 0), 0);
    const totalProductionTj = filteredData.reduce((sum, item) => sum + (item.crude_processed_tj || 0), 0);
    
    // Calculer les non-conformités avec la nouvelle logique
    const totalNonConformities = filteredData.reduce((sum, item) => {
      let count = 0;
      const yieldParameters = [
        { name: 'butane_yield', value: item.butane_yield },
        { name: 'el_yield', value: item.el_yield },
        { name: 'naphta_yield', value: item.naphta_yield },
        { name: 'kero_yield', value: item.kero_yield },
        { name: 'got_yield', value: item.got_yield },
        { name: 'rsv_yield', value: item.rsv_yield }
      ];

      yieldParameters.forEach(param => {
        if (param.value) {
          const validation = validateYieldParameter(param.name, param.value, item.date_recorded);
          if (validation.status === 'non_compliant') {
            count++;
          }
        }
      });

      return sum + count;
    }, 0);
    
    return {
      totalRecords,
      avgYields,
      totalProductionTh,
      totalProductionTj,
      totalNonConformities,
      avgProductionTh: totalProductionTh / totalRecords,
      avgProductionTj: totalProductionTj / totalRecords
    };
  }, [filteredData, validateYieldParameter]);

  const chartData = useMemo(() => {
    return filteredData.map(item => ({
      date: new Date(item.date_recorded).toLocaleDateString('fr-FR'),
      butane: item.butane_yield || 0,
      el: item.el_yield || 0,
      naphta: item.naphta_yield || 0,
      kero: item.kero_yield || 0,
      got: item.got_yield || 0,
      rsv: item.rsv_yield || 0,
      total: item.total_yield || 0,
      productionTh: item.crude_processed_th || 0,
      productionTj: item.crude_processed_tj || 0
    }));
  }, [filteredData]);

  const handleDateRangeChange = (startDate: Date, endDate: Date) => {
    setDateRange({ start: startDate, end: endDate });
  };

  const exportData = () => {
    const csvContent = [
      ['Date', 'Unité', 'Brut Traité (T/H)', 'Brut Traité (T/J)', 'Butane (%)', 'EL (%)', 'Naphta (%)', 'Kérosène (%)', 'GOT (%)', 'RSV (%)', 'Total (%)'],
      ...filteredData.map(item => [
        new Date(item.date_recorded).toLocaleDateString('fr-FR'),
        item.unit_name,
        item.crude_processed_th || '',
        item.crude_processed_tj || '',
        item.butane_yield || '',
        item.el_yield || '',
        item.naphta_yield || '',
        item.kero_yield || '',
        item.got_yield || '',
        item.rsv_yield || '',
        item.total_yield || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rendements_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <div>Chargement des données...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filtres et Période</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Période</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 derniers jours</SelectItem>
                  <SelectItem value="30">30 derniers jours</SelectItem>
                  <SelectItem value="90">90 derniers jours</SelectItem>
                  <SelectItem value="365">1 an</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Produit</label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les produits</SelectItem>
                  <SelectItem value="butane">Butane</SelectItem>
                  <SelectItem value="el">Essence Légère</SelectItem>
                  <SelectItem value="naphta">Naphta</SelectItem>
                  <SelectItem value="kero">Kérosène</SelectItem>
                  <SelectItem value="got">GOT</SelectItem>
                  <SelectItem value="rsv">RSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Actions</label>
              <Button onClick={exportData} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <DateRangeFilter 
              onDateRangeChange={handleDateRangeChange}
              title="Période personnalisée"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Total Enregistrements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{aggregatedStats.totalRecords || 0}</div>
            <div className="text-sm text-gray-600">mesures sur la période</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Production Moyenne T/H</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {aggregatedStats.avgProductionTh ? `${aggregatedStats.avgProductionTh.toFixed(1)}` : '0'}
            </div>
            <div className="text-sm text-gray-600">brut traité moyen</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Production Cumulative T/J</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {aggregatedStats.totalProductionTj ? `${aggregatedStats.totalProductionTj.toFixed(1)}` : '0'}
            </div>
            <div className="text-sm text-gray-600">total brut traité</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Non-conformités</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{aggregatedStats.totalNonConformities || 0}</div>
            <div className="text-sm text-gray-600">calculées automatiquement</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rendements Moyens par Produit</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {aggregatedStats.avgYields && Object.entries(aggregatedStats.avgYields).map(([product, yield_value]) => {
              const productNames: Record<string, string> = {
                butane: 'Butane',
                el: 'Essence Légère',
                naphta: 'Naphta',
                kero: 'Kérosène',
                got: 'GOT',
                rsv: 'RSV'
              };
              
              const yieldParamNames: Record<string, string> = {
                butane: 'butane_yield',
                el: 'el_yield',
                naphta: 'naphta_yield',
                kero: 'kero_yield',
                got: 'got_yield',
                rsv: 'rsv_yield'
              };
              
              const validation = validateYieldParameter(yieldParamNames[product], yield_value, new Date().toISOString());
              const badgeColor = validation.status === 'compliant' ? 'bg-green-500' : 
                                validation.status === 'non_compliant' ? 'bg-red-500' : 'bg-gray-500';
              
              return (
                <div key={product} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">{productNames[product]}</div>
                    <div className="text-sm text-gray-600">{yield_value.toFixed(2)}%</div>
                  </div>
                  <Badge className={badgeColor}>
                    {validation.status === 'compliant' ? 'Conforme' : 
                     validation.status === 'non_compliant' ? 'Non-conforme' : 'Pas de norme'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Évolution des Rendements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="butane" stroke="#ef4444" name="Butane" strokeWidth={2} />
                  <Line type="monotone" dataKey="el" stroke="#22c55e" name="EL" strokeWidth={2} />
                  <Line type="monotone" dataKey="naphta" stroke="#3b82f6" name="Naphta" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Production Journalière (T/H)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="productionTh" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
