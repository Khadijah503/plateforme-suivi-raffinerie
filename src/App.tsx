import { Toaster } from "@/components/ui/toaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SidebarProvider } from "@/components/ui/sidebar";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import WaterTreatmentPage from "./pages/WaterTreatmentPage";
import ProductQualityPage from "./pages/ProductQualityPage";
import EquipmentPage from "./pages/EquipmentPage";
import ShutdownStartupPage from "./pages/ShutdownStartupPage";
import SettingsPage from "./pages/SettingsPage";
import AdminUsersPage from "@/pages/AdminUsersPage.tsx";
import CommercialStandardsPage from "./pages/CommercialStandardsPage";
import SecurityRegulationsPage from "./pages/SecurityRegulationsPage";
import WorkManagementPage from "./pages/WorkManagementPage";
import TechnicalStopManagementPage from "./pages/TechnicalStopManagementPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Index />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/water-treatment" 
            element={
              <ProtectedRoute>
                <WaterTreatmentPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/product-quality" 
            element={
              <ProtectedRoute>
                <ProductQualityPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/commercial-standards" 
            element={
              <ProtectedRoute>
                <CommercialStandardsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/equipment" 
            element={
              <ProtectedRoute>
                <EquipmentPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/shutdown-startup" 
            element={
              <ProtectedRoute>
                <ShutdownStartupPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/security-regulations" 
            element={
              <ProtectedRoute>
                <SecurityRegulationsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/work-management" 
            element={
              <ProtectedRoute>
                <WorkManagementPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/technical-stop-management" 
            element={
              <ProtectedRoute>
                <TechnicalStopManagementPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <SidebarProvider>
                  <SettingsPage />
                </SidebarProvider>
              </ProtectedRoute>
            } 
          />
          <Route
            path="/admin-users"
            element={
              <ProtectedRoute>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
