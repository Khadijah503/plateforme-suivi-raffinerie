
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { CommercialStandardsTable } from "@/components/tables/CommercialStandardsTable";
import { YieldStandardsTable } from "@/components/tables/YieldStandardsTable";
import { TooltipWrapper } from "@/components/ui/tooltip-wrapper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StandardsCalendar } from "@/components/calendar/StandardsCalendar";
import { useState } from "react";

export default function CommercialStandardsPage() {
  const [activeTab, setActiveTab] = useState("quality");

  return (
    <TooltipWrapper>
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger className="-ml-1" />
              <h1 className="text-lg font-semibold">Normes Commerciales</h1>
            </header>
            
            <div className="flex flex-1 flex-col gap-4 p-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">Gestion des Normes Commerciales</h3>
                <p className="text-sm text-blue-700">
                  Définissez et gérez les normes commerciales pour les tests de qualité des produits et les rendements de production.
                  Ces normes servent de référence pour valider la conformité des mesures et analyses.
                </p>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="quality">Normes de Qualité</TabsTrigger>
                  <TabsTrigger value="yields">Normes de Rendement</TabsTrigger>
                  <TabsTrigger value="calendar">Vue Calendrier</TabsTrigger>
                </TabsList>

                <TabsContent value="quality" className="space-y-4">
                  <CommercialStandardsTable />
                </TabsContent>

                <TabsContent value="yields" className="space-y-4">
                  <YieldStandardsTable />
                </TabsContent>

                <TabsContent value="calendar" className="space-y-4">
                  <StandardsCalendar />
                </TabsContent>
              </Tabs>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipWrapper>
  );
}
