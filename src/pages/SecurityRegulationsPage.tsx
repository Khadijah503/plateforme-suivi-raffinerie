import { useState } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarInset, SidebarTrigger, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdvancedDataTable } from "@/components/tables/AdvancedDataTable";
import { SecurityBypassForm } from "@/components/forms/SecurityBypassForm";
import { RegulationLoopForm } from "@/components/forms/RegulationLoopForm";
import { TableActions } from "@/components/common/TableActions";
import { useSecurityBypassesData, useRegulationLoopsData } from "@/hooks/useSecurityRegulationsData";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BouclageRateBadge } from "@/components/security/BouclageRateBadge";

export default function SecurityRegulationsPage() {
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isRegulationModalOpen, setIsRegulationModalOpen] = useState(false);
  const [editingSecurityData, setEditingSecurityData] = useState(null);
  const [editingRegulationData, setEditingRegulationData] = useState(null);
  const [isAddRegulationMode, setIsAddRegulationMode] = useState(false);
  
  const { data: securityBypassesData, isLoading: securityLoading } = useSecurityBypassesData();
  const { data: regulationLoopsData, isLoading: regulationLoading } = useRegulationLoopsData();

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Actif", variant: "destructive" as const },
      expired: { label: "Expiré", variant: "secondary" as const },
      compliant: { label: "Bouclé", variant: "default" as const },
      non_compliant: { label: "Non Bouclé", variant: "destructive" as const }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const securityColumns = [
    {
      key: 'date',
      label: 'Date',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => format(new Date(value), 'dd/MM/yyyy', { locale: fr })
    },
    {
      key: 'time',
      label: 'Heure',
      sortable: true,
      filterable: true
    },
    {
      key: 'author',
      label: 'Auteur',
      sortable: true,
      filterable: true
    },
    {
      key: 'function_role',
      label: 'Rôle',
      sortable: true,
      filterable: true
    },
    {
      key: 'securities',
      label: 'Sécurités',
      sortable: true,
      filterable: true
    },
    {
      key: 'reason',
      label: 'Raison',
      sortable: true,
      filterable: true
    },
    {
      key: 'status',
      label: 'Statut',
      type: 'status' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => getStatusBadge(value)
    }
  ];

  const regulationColumns = [
    {
      key: 'date',
      label: 'Date',
      type: 'date' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => format(new Date(value), 'dd/MM/yyyy', { locale: fr })
    },
    {
      key: 'regulation',
      label: 'Régulation',
      sortable: true,
      filterable: true
    },
    {
      key: 'unit',
      label: 'Unité',
      sortable: true,
      filterable: true
    },
    {
      key: 'status',
      label: 'Statut',
      type: 'status' as const,
      sortable: true,
      filterable: true,
      render: (value: string) => getStatusBadge(value)
    }
  ];

  // Nouveau : réinitialisation synchronisée à la fermeture
  const handleCloseRegulationModal = () => {
    setIsRegulationModalOpen(false);
    setEditingRegulationData(null);
    setIsAddRegulationMode(false);
  };

  const handleCloseSecurityModal = () => {
    setIsSecurityModalOpen(false);
    setEditingSecurityData(null);
  };

  // Ajout explicite d'une boucle (reset édition, mode "ajout")
  const handleOpenRegulationModalForAdd = () => {
    setEditingRegulationData(null);
    setIsAddRegulationMode(true);
    setIsRegulationModalOpen(true);
  }
  const handleOpenRegulationModalForEdit = (data: any) => {
    setEditingRegulationData(data);
    setIsAddRegulationMode(false);
    setIsRegulationModalOpen(true);
  }

  // Calcul taux de bouclage :
  const boucleCount = regulationLoopsData
    ? regulationLoopsData.filter((row: any) => row.status === "compliant").length
    : 0;
  const totalCount = regulationLoopsData?.length || 0;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <h1 className="text-lg font-semibold">Sécurités & Régulations</h1>
            </div>
          </header>
          
          <div className="flex flex-1 flex-col gap-6 p-4">
            <Tabs defaultValue="bypasses" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="bypasses">Sécurités By-passées</TabsTrigger>
                <TabsTrigger value="regulations">Boucles de Régulation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="bypasses" className="space-y-4">
                <div className="flex justify-end">
                  <Button onClick={() => setIsSecurityModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nouveau By-pass
                  </Button>
                </div>
                
                <AdvancedDataTable
                  data={securityBypassesData || []}
                  columns={securityColumns}
                  title="Sécurités By-passées"
                  enableSearch={true}
                  enableFilters={true}
                  enableExport={true}
                  actions={(row) => (
                    <TableActions
                      row={row}
                      onEdit={(data) => {
                        setEditingSecurityData(data);
                        setIsSecurityModalOpen(true);
                      }}
                      editComponent={
                        <SecurityBypassForm
                          onSuccess={handleCloseSecurityModal}
                          initialData={editingSecurityData}
                        />
                      }
                    />
                  )}
                />
              </TabsContent>
              
              <TabsContent value="regulations" className="space-y-4">
                <div className="flex justify-between">
                  <Button onClick={handleOpenRegulationModalForAdd}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle Boucle
                  </Button>
                  {/* Affiche le taux de bouclage */}
                  <BouclageRateBadge boucleCount={boucleCount} totalCount={totalCount} />
                </div>
                
                <AdvancedDataTable
                  data={regulationLoopsData || []}
                  columns={regulationColumns}
                  title="Boucles de Régulation"
                  enableSearch={true}
                  enableFilters={true}
                  enableExport={true}
                  actions={(row) => (
                    <TableActions
                      row={row}
                      onEdit={handleOpenRegulationModalForEdit}
                      editComponent={
                        <RegulationLoopForm
                          onSuccess={handleCloseRegulationModal}
                          initialData={editingRegulationData}
                        />
                      }
                    />
                  )}
                />
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>

      {/* Modal pour les by-pass de sécurité */}
      <Dialog open={isSecurityModalOpen} onOpenChange={handleCloseSecurityModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {editingSecurityData ? 'Modifier' : 'Ajouter'} un By-pass de Sécurité
            </DialogTitle>
          </DialogHeader>
          <SecurityBypassForm
            onSuccess={handleCloseSecurityModal}
            initialData={editingSecurityData}
          />
        </DialogContent>
      </Dialog>

      {/* Modal pour les boucles de régulation */}
      <Dialog
        open={isRegulationModalOpen}
        onOpenChange={(open) => {
          setIsRegulationModalOpen(open);
          // Quand on ferme, on reset tout (mode "ajout" ET données d'édition)
          if (!open) {
            setEditingRegulationData(null);
            setIsAddRegulationMode(false);
          }
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {editingRegulationData
                ? 'Modifier'
                : isAddRegulationMode
                  ? 'Ajouter'
                  : ''} une Boucle de Régulation
            </DialogTitle>
          </DialogHeader>
          {/* Affiche le formulaire SEULEMENT si : 
              - on édite (données présentes), OU 
              - on a explicitement cliqué "Nouvelle Boucle" */}
          {isRegulationModalOpen && (editingRegulationData !== null || isAddRegulationMode) && (
            <RegulationLoopForm
              onSuccess={handleCloseRegulationModal}
              initialData={editingRegulationData}
            />
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
