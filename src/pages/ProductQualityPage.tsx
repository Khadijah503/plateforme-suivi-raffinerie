
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProductQualityTable } from "@/components/tables/ProductQualityTable";
import { ProductQualityModal } from "@/components/modals/ProductQualityModal";
import { YieldTrackingTable } from "@/components/quality/YieldTrackingTable";
import { YieldAggregationsAndFilters } from "@/components/quality/YieldAggregationsAndFilters";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { useProductQualityData } from "@/hooks/useProductQualityData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TooltipWrapper } from "@/components/ui/tooltip-wrapper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProductQualityPage() {
  const [isQualityModalOpen, setIsQualityModalOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState("evaporation_95");
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });
  const { data: qualityData } = useProductQualityData();

  const filteredData = qualityData?.filter(item => {
    const itemDate = new Date(item.test_date);
    return itemDate >= dateRange.start && itemDate <= dateRange.end;
  }) || [];

  const chartData = filteredData?.filter(item => item[selectedMetric] !== null).map(item => ({
    ...item,
    date: new Date(item.test_date).toLocaleDateString('fr-FR'),
    value: item[selectedMetric]
  })) || [];

  const metrics = [
    { key: "evaporation_95", label: "95% évaporation butane" },
    { key: "tv_el", label: "TV EL" },
    { key: "point_initial", label: "Point Initial Naphta" },
    { key: "point_final", label: "Point Final Naphta" },
    { key: "tv_reformat", label: "TV reformat" },
    { key: "reformat_10", label: "10% reformat" },
    { key: "flash_kero", label: "Flash Kérosène" },
    { key: "cristallisation", label: "Cristallisation" },
    { key: "trouble", label: "90% GOT" },
    { key: "trouble_got", label: "Trouble GOT" },
    { key: "flash_got", label: "Flash GOT" },
    { key: "cetane", label: "Cétane" },
    { key: "viscosity", label: "Viscosité RSV" },
    { key: "ecoulement_rsv", label: "Écoulement RSV" }
  ];

  const handleDateRangeChange = (startDate: Date, endDate: Date) => {
    setDateRange({ start: startDate, end: endDate });
  };

  return (
    <TooltipWrapper>
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger className="-ml-1" />
              <h1 className="text-lg font-semibold">Qualité des Produits</h1>
            </header>
            
            <div className="flex flex-1 flex-col gap-4 p-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">Suivi Qualité des Produits</h3>
                <p className="text-sm text-blue-700">
                  Suivi journalier avec possibilité de renseigner plusieurs données par jour selon la disponibilité des résultats du labo.
                  Les paramètres sont automatiquement validés selon les normes commerciales en vigueur.
                </p>
              </div>

              <Tabs defaultValue="tests" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="tests">Tests Qualité</TabsTrigger>
                  <TabsTrigger value="yields">Rendements</TabsTrigger>
                  <TabsTrigger value="charts">Graphiques</TabsTrigger>
                </TabsList>

                <TabsContent value="tests" className="space-y-4">
                  <div className="flex justify-end">
                    <Button onClick={() => setIsQualityModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Nouveau Test Qualité
                    </Button>
                  </div>
                  <ProductQualityTable />
                </TabsContent>

                <TabsContent value="yields" className="space-y-4">
                  <YieldTrackingTable />
                  <YieldAggregationsAndFilters />
                </TabsContent>

                <TabsContent value="charts" className="space-y-4">
                  <DateRangeFilter 
                    onDateRangeChange={handleDateRangeChange}
                    title="Filtre de période pour les graphiques"
                  />

                  <Card>
                    <CardHeader>
                      <CardTitle>Métrique à visualiser</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {metrics.map(metric => (
                            <SelectItem key={metric.key} value={metric.key}>{metric.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        Évolution - {metrics.find(m => m.key === selectedMetric)?.label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line 
                              type="monotone" 
                              dataKey="value" 
                              stroke="#f59e0b" 
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              
              <ProductQualityModal
                isOpen={isQualityModalOpen}
                onClose={() => setIsQualityModalOpen(false)}
              />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipWrapper>
  );
}
