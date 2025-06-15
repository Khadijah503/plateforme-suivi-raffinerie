
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdvancedDataTable } from "@/components/tables/AdvancedDataTable";
import { TechnicalStopForm } from "@/components/forms/TechnicalStopForm";
import { TechnicalStopWorkForm } from "@/components/forms/TechnicalStopWorkForm";
import { TableActions } from "@/components/common/TableActions";
import { useTechnicalStopsData } from "@/hooks/useTechnicalStopsData";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function TechnicalStopManagementPage() {
  const [isStopModalOpen, setIsStopModalOpen] = useState(false);
  const [isWorkModalOpen, setIsWorkModalOpen] = useState(false);
  const [editingStopData, setEditingStopData] = useState(null);
  const [editingWorkData, setEditingWorkData] = useState(null);
  const [selectedStopId, setSelectedStopId] = useState<string>('');
  
  const { data: technicalStopsData, isLoading } = useTechnicalStopsData();

  // Flatten the data to show works in the main table
  const flattenedData = technicalStopsData?.reduce((acc: any[], stop) => {
    if (stop.works && stop.works.length > 0) {
      stop.works.forEach((work: any) => {
        acc.push({
          ...work,
          stop_date: stop.stop_date,
          stop_unit: stop.unit,
          stop_id: stop.id
        });
      });
    } else {
      // Add the stop itself if no works
      acc.push({
        id: stop.id,
        stop_date: stop.stop_date,
        stop_unit: stop.unit,
        stop_id: stop.id,
        demandeur: '-',
        responsable: '-',
        service_realisation: '-',
        duree_estimee: '-',
        date_debut: null,
        delai: '-',
        suivi_realisation: 'Aucun travail',
        commentaire: '-'
      });
    }
    return acc;
  }, []) || [];

  const getSuiviStatus = (suivi: string) => {
    if (suivi?.toLowerCase().includes('terminé')) {
      return <Badge variant="default">Terminé</Badge>;
    } else if (suivi?.toLowerCase().includes('cours')) {
      return <Badge variant="secondary">En cours</Badge>;
    } else if (suivi?.toLowerCase().includes('planifié')) {
      return <Badge variant="outline">Planifié</Badge>;
    }
    return <Badge variant="secondary">{suivi}</Badge>;
  };

  const columns = [
    {
      key: 'stop_date',
      label: 'Date d\'arrêt',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => format(new Date(value), 'dd/MM/yyyy', { locale: fr })
    },
    {
      key: 'stop_unit',
      label: 'Unité',
      sortable: true,
      filterable: true
    },
    {
      key: 'demandeur',
      label: 'Demandeur',
      sortable: true,
      filterable: true
    },
    {
      key: 'responsable',
      label: 'Responsable',
      sortable: true,
      filterable: true
    },
    {
      key: 'service_realisation',
      label: 'Service',
      sortable: true,
      filterable: true
    },
    {
      key: 'duree_estimee',
      label: 'Durée estimée',
      sortable: true,
      filterable: true
    },
    {
      key: 'date_debut',
      label: 'Date début',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => value ? format(new Date(value), 'dd/MM/yyyy', { locale: fr }) : '-'
    },
    {
      key: 'suivi_realisation',
      label: 'Suivi',
      type: 'status' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => getSuiviStatus(value)
    }
  ];

  const handleCloseStopModal = () => {
    setIsStopModalOpen(false);
    setEditingStopData(null);
  };

  const handleCloseWorkModal = () => {
    setIsWorkModalOpen(false);
    setEditingWorkData(null);
    setSelectedStopId('');
  };

  const handleAddWork = (stopId: string) => {
    setSelectedStopId(stopId);
    setIsWorkModalOpen(true);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <h1 className="text-lg font-semibold">Travaux Arrêt Direction</h1>
              <div className="ml-auto flex gap-2">
                <Button onClick={() => setIsStopModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvel Arrêt
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    if (technicalStopsData && technicalStopsData.length > 0) {
                      setSelectedStopId(technicalStopsData[0].id);
                      setIsWorkModalOpen(true);
                    }
                  }}
                  disabled={!technicalStopsData || technicalStopsData.length === 0}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau Travail
                </Button>
              </div>
            </div>
          </header>
          
          <div className="flex flex-1 flex-col gap-6 p-4">
            <AdvancedDataTable
              data={flattenedData || []}
              columns={columns}
              title="Travaux d'Arrêt Technique"
              enableSearch={true}
              enableFilters={true}
              enableExport={true}
              actions={(row) => (
                <div className="flex gap-2">
                  <TableActions
                    row={row}
                    onEdit={(data) => {
                      if (data.demandeur === '-') {
                        // It's a stop, edit the stop
                        setEditingStopData(data);
                        setIsStopModalOpen(true);
                      } else {
                        // It's a work, edit the work
                        setEditingWorkData(data);
                        setSelectedStopId(data.stop_id);
                        setIsWorkModalOpen(true);
                      }
                    }}
                    editComponent={
                      row.demandeur === '-' ? (
                        <TechnicalStopForm
                          onSuccess={handleCloseStopModal}
                          initialData={editingStopData}
                        />
                      ) : (
                        <TechnicalStopWorkForm
                          onSuccess={handleCloseWorkModal}
                          technicalStopId={selectedStopId}
                          initialData={editingWorkData}
                        />
                      )
                    }
                    canEdit={true}
                    canDelete={false}
                  />
                  {row.demandeur === '-' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddWork(row.stop_id)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            />
          </div>
        </SidebarInset>
      </div>

      {/* Modal pour les arrêts techniques */}
      <Dialog open={isStopModalOpen} onOpenChange={handleCloseStopModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingStopData ? 'Modifier' : 'Ajouter'} un Arrêt Technique
            </DialogTitle>
          </DialogHeader>
          <TechnicalStopForm
            onSuccess={handleCloseStopModal}
            initialData={editingStopData}
          />
        </DialogContent>
      </Dialog>

      {/* Modal pour les travaux d'arrêt */}
      <Dialog open={isWorkModalOpen} onOpenChange={handleCloseWorkModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingWorkData ? 'Modifier' : 'Ajouter'} un Travail d'Arrêt
            </DialogTitle>
          </DialogHeader>
          {selectedStopId && (
            <TechnicalStopWorkForm
              onSuccess={handleCloseWorkModal}
              technicalStopId={selectedStopId}
              initialData={editingWorkData}
            />
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
