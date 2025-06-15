
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus, Settings } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ReformingParametersForm } from "@/components/forms/ReformingParametersForm";
import { useReformingParameters } from "@/hooks/useReformingParameters";
import { useReactorConfig } from "@/hooks/useReactorConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ReformingParametersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: reformingData } = useReformingParameters();
  const { data: reactorConfig } = useReactorConfig();

  const totalCatalyst = reactorConfig?.reduce((sum, reactor) => sum + (reactor.catalyst_charge_kg || 0), 0) || 0;

  return (
    <div className="min-h-screen flex w-full">
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-2 flex-1">
            <Settings className="w-6 h-6 text-blue-600" />
            <h1 className="text-lg font-semibold">Paramètres du Reforming</h1>
            <div className="ml-auto">
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter des paramètres
              </Button>
            </div>
          </div>
        </header>
        
        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">Suivi des Paramètres du Reforming</h3>
            <p className="text-sm text-blue-700">
              Interface pour le suivi journalier des paramètres de reforming avec calcul automatique du WSHV.
            </p>
          </div>

          {/* Configuration des réacteurs */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration des Réacteurs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Réacteur</TableHead>
                    <TableHead>Charge Catalyseur (kg)</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reactorConfig?.map((reactor) => (
                    <TableRow key={reactor.id}>
                      <TableCell className="font-medium">{reactor.reactor_name}</TableCell>
                      <TableCell>{reactor.catalyst_charge_kg}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          reactor.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {reactor.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-semibold bg-gray-50">
                    <TableCell>Total</TableCell>
                    <TableCell>{totalCatalyst} kg</TableCell>
                    <TableCell>-</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Paramètres de reforming */}
          <Card>
            <CardHeader>
              <CardTitle>Paramètres Journaliers</CardTitle>
            </CardHeader>
            <CardContent>
              {reformingData && reformingData.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Charge Naphta (t/h)</TableHead>
                      <TableHead>Densité Naphta</TableHead>
                      <TableHead>WSHV (h⁻¹)</TableHead>
                      <TableHead>% H2</TableHead>
                      <TableHead>NO</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reformingData.map((param) => (
                      <TableRow key={param.id}>
                        <TableCell>{new Date(param.date_recorded).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>{param.charge_naphta}</TableCell>
                        <TableCell>{param.density_naphta}</TableCell>
                        <TableCell>{param.wshv}</TableCell>
                        <TableCell>{param.h2_percentage}%</TableCell>
                        <TableCell>{param.octane_number}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  Aucun paramètre de reforming enregistré
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
      
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl">
          <ReformingParametersForm
            onSuccess={() => setIsModalOpen(false)}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
