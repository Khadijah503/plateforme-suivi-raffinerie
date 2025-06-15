
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, AlertTriangle, Settings, Hammer } from "lucide-react";
import { EquipmentProblemsModule } from "@/components/equipment/EquipmentProblemsModule";
import { EquipmentIncidentsModule } from "@/components/equipment/EquipmentIncidentsModule";
import { EquipmentAvailabilityModule } from "@/components/equipment/EquipmentAvailabilityModule";
import { EquipmentWorksModule } from "@/components/equipment/EquipmentWorksModule";

export default function EquipmentPage() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <Wrench className="w-5 h-5 text-purple-600" />
              <h1 className="text-lg font-semibold">Gestion des Équipements</h1>
            </div>
          </header>
          
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    Problèmes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-600">
                    Signalement et suivi des problèmes d'équipements
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    Incidents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-600">
                    Gestion des incidents avec/sans arrêt
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings className="w-4 h-4 text-green-500" />
                    Disponibilité
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-600">
                    Suivi de la disponibilité des équipements critiques
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Hammer className="w-4 h-4 text-blue-500" />
                    Travaux
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-600">
                    Planification et suivi des travaux
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="problems" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="problems" className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Problèmes
                </TabsTrigger>
                <TabsTrigger value="incidents" className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Incidents
                </TabsTrigger>
                <TabsTrigger value="availability" className="flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Disponibilité
                </TabsTrigger>
                <TabsTrigger value="works" className="flex items-center gap-2">
                  <Hammer className="w-4 h-4" />
                  Travaux
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="problems" className="space-y-4">
                <EquipmentProblemsModule />
              </TabsContent>
              
              <TabsContent value="incidents" className="space-y-4">
                <EquipmentIncidentsModule />
              </TabsContent>
              
              <TabsContent value="availability" className="space-y-4">
                <EquipmentAvailabilityModule />
              </TabsContent>
              
              <TabsContent value="works" className="space-y-4">
                <EquipmentWorksModule />
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
