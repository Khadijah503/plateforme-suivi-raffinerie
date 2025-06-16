
import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdvancedDataTable } from "@/components/tables/AdvancedDataTable";
import { WorkManagementForm } from "@/components/forms/WorkManagementForm";
import { OverdueActionsModal } from "@/components/work-management/OverdueActionsModal";
import { CompletedActionsModal } from "@/components/work-management/CompletedActionsModal";
import { TableActions } from "@/components/common/TableActions";
import { useWorkManagementData } from "@/hooks/useWorkManagementData";
import { format, isAfter, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function WorkManagementPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [isOverdueModalOpen, setIsOverdueModalOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);
  
  const { data: workData, isLoading } = useWorkManagementData();

  // Compter les actions en retard (délai dépassé ET pas 100% de réalisation)
  const overdueCount = workData?.filter(item => {
    if (!item.date_estimate || item.realization_percentage === 100) return false;
    const estimatedDate = parseISO(item.date_estimate);
    const today = new Date();
    return isAfter(today, estimatedDate);
  }).length || 0;

  // Compter les actions réalisées (100% de réalisation)
  const completedCount = workData?.filter(item => item.realization_percentage === 100).length || 0;

  const columns = [
    {
      key: 'date',
      label: 'Date',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => value ? format(new Date(value), 'dd/MM/yyyy', { locale: fr }) : '-'
    },
    {
      key: 'equipment_type',
      label: 'Type équipement',
      sortable: true,
      filterable: true,
      render: (value: string) => value ? value.charAt(0).toUpperCase() + value.slice(1) : '-'
    },
    {
      key: 'tag_equipment',
      label: 'TAG Équipement',
      sortable: true,
      filterable: true
    },
    {
      key: 'location',
      label: 'Localisation',
      sortable: true,
      filterable: true
    },
    {
      key: 'planned_action',
      label: 'Action prévue',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <div className="max-w-xs truncate" title={value}>
          {value}
        </div>
      )
    },
    {
      key: 'responsible',
      label: 'Responsable',
      sortable: true,
      filterable: true
    },
    {
      key: 'realization_percentage',
      label: 'Réalisation (%)',
      type: 'number' as const,
      sortable: true,
      filterable: true,
      render: (value: number) => `${value || 0}%`
    },
    {
      key: 'date_estimate',
      label: 'Délai',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => value ? format(new Date(value), 'dd/MM/yyyy', { locale: fr }) : '-'
    }
  ];

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingData(null);
  };

  const handleEdit = (data: any) => {
    setEditingData(data);
    setIsModalOpen(true);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <h1 className="text-lg font-semibold">Gestion des Travaux</h1>
              <div className="ml-auto flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setIsOverdueModalOpen(true)}
                  className="text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Actions en retard
                  {overdueCount > 0 && (
                    <Badge variant="destructive" className="ml-2">
                      {overdueCount}
                    </Badge>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsCompletedModalOpen(true)}
                  className="text-green-600 border-green-200 hover:bg-green-50"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Actions réalisées
                  {completedCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {completedCount}
                    </Badge>
                  )}
                </Button>
                <Button onClick={() => setIsModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau Travail
                </Button>
              </div>
            </div>
          </header>
          
          <div className="flex flex-1 flex-col gap-6 p-4">
            <AdvancedDataTable
              data={workData || []}
              columns={columns}
              title="Liste des Travaux"
              enableSearch={true}
              enableFilters={true}
              enableExport={true}
              actions={(row) => (
                <TableActions
                  row={row}
                  onEdit={handleEdit}
                  editComponent={
                    <WorkManagementForm
                      onSuccess={handleCloseModal}
                      initialData={editingData}
                    />
                  }
                />
              )}
            />
          </div>
        </SidebarInset>
      </div>

      {/* Modal pour ajouter/modifier un travail */}
      <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingData ? 'Modifier' : 'Ajouter'} un Travail
            </DialogTitle>
          </DialogHeader>
          <WorkManagementForm
            onSuccess={handleCloseModal}
            initialData={editingData}
          />
        </DialogContent>
      </Dialog>

      {/* Modal pour les actions en retard */}
      <OverdueActionsModal 
        open={isOverdueModalOpen}
        onOpenChange={setIsOverdueModalOpen}
      />

      {/* Modal pour les actions réalisées */}
      <CompletedActionsModal 
        open={isCompletedModalOpen}
        onOpenChange={setIsCompletedModalOpen}
      />
    </SidebarProvider>
  );
}
