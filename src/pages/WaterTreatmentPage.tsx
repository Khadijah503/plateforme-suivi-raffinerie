
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { WaterTreatmentTableWithRanges } from "@/components/tables/WaterTreatmentTableWithRanges";
import { WaterTreatmentModal } from "@/components/modals/WaterTreatmentModal";
import { WaterParameterSpecifications } from "@/components/WaterParameterSpecifications";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { WaterTreatmentAdvancedFilters } from "@/components/WaterTreatmentAdvancedFilters";
import { WaterTreatmentNonConformityAnalysis } from "@/components/WaterTreatmentNonConformityAnalysis";
import { useWaterTreatmentData } from "@/hooks/useWaterTreatmentData";

export default function WaterTreatmentPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState("ph_level");
  const [selectedEquipmentType, setSelectedEquipmentType] = useState("all");
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });
  const { data: waterData } = useWaterTreatmentData();

  const filteredData = waterData?.filter(item => {
    const itemDate = new Date(item.timestamp);
    const dateInRange = itemDate >= dateRange.start && itemDate <= dateRange.end;
    const equipmentMatch = selectedEquipmentType === "all" || item.equipment_type === selectedEquipmentType;
    return dateInRange && equipmentMatch;
  }) || [];

  const chartData = filteredData?.filter(item => item[selectedMetric] !== null).map(item => ({
    ...item,
    date: new Date(item.timestamp).toLocaleDateString('fr-FR'),
    value: item[selectedMetric]
  })) || [];

  const metrics = [
    { key: "ph_level", label: "pH" },
    { key: "ta_level", label: "TA (°F)" },
    { key: "tac_level", label: "TAC (°F)" },
    { key: "cond_level", label: "Conductivité (µs/cm)" },
    { key: "th_level", label: "TH (mg/l)" },
    { key: "sio2_level", label: "SiO2 (mg/l)" },
    { key: "chlore_libre", label: "Chlore libre (mg/l)" },
    { key: "phosphates", label: "Phosphates (mg/l)" }
  ];

  const handleDateRangeChange = (startDate: Date, endDate: Date) => {
    setDateRange({ start: startDate, end: endDate });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <h1 className="text-lg font-semibold">Traitement des Eaux</h1>
              <div className="ml-auto">
                <Button onClick={() => setIsModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvelle Mesure
                </Button>
              </div>
            </div>
          </header>
          
          <div className="flex flex-1 flex-col gap-4 p-4">
            <WaterParameterSpecifications />

            <DateRangeFilter 
              onDateRangeChange={handleDateRangeChange}
              title="Filtre de période pour les graphiques"
            />

            <WaterTreatmentAdvancedFilters
              selectedMetric={selectedMetric}
              onMetricChange={setSelectedMetric}
              selectedEquipmentType={selectedEquipmentType}
              onEquipmentTypeChange={setSelectedEquipmentType}
              metrics={metrics}
              chartData={chartData}
            />

            <WaterTreatmentTableWithRanges />

            <WaterTreatmentNonConformityAnalysis />
            
            <WaterTreatmentModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
            />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
