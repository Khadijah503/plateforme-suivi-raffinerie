
import { useState } from 'react';
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { MonthNavigator } from '@/components/MonthNavigator';
import { EquipmentDashboard } from '@/components/EquipmentDashboard';
import { WaterTreatmentDashboard } from '@/components/WaterTreatmentDashboard';
import { ProductQualityDashboard } from '@/components/ProductQualityDashboard';
import { ShutdownStartupDashboard } from '@/components/ShutdownStartupDashboard';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Index() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentPage, setCurrentPage] = useState(1);
  const dashboardsPerPage = 2;

  const handleDateChange = (date: Date | "today") => {
    if (date === "today") {
      setSelectedDate(new Date());
    } else {
      setSelectedDate(date);
    }
  };

  const dashboards = [
    { component: <EquipmentDashboard key="equipment" />, title: "Équipements" },
    { component: <WaterTreatmentDashboard key="water" />, title: "Traitement des Eaux" },
    { component: <ProductQualityDashboard key="quality" />, title: "Qualité des Produits" },
    { component: <ShutdownStartupDashboard key="shutdown" />, title: "Arrêts/Démarrages" }
  ];

  const totalPages = Math.ceil(dashboards.length / dashboardsPerPage);
  const startIndex = (currentPage - 1) * dashboardsPerPage;
  const currentDashboards = dashboards.slice(startIndex, startIndex + dashboardsPerPage);

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <h1 className="text-lg font-semibold">Tableau de Bord - Raffinerie</h1>
          </header>
          
          <div className="flex flex-1 flex-col gap-6 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Vue d'ensemble</h2>
              <MonthNavigator 
                currentDate={selectedDate}
                onDateChange={handleDateChange}
              />
            </div>
            
            {/* Single column layout for better responsivity */}
            <div className="grid grid-cols-1 gap-6">
              {currentDashboards.map((dashboard, index) => (
                <div key={startIndex + index} className="w-full">
                  {dashboard.component}
                </div>
              ))}
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Précédent
                </Button>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    Page {currentPage} sur {totalPages}
                  </span>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2"
                >
                  Suivant
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Page indicators */}
            <div className="flex justify-center gap-2 mt-4">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    currentPage === i + 1 
                      ? 'bg-blue-600' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Aller à la page ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
