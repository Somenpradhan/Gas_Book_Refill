import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '../config/brand';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { useAppStore } from '../store/useAppStore';
import { PublicLayout } from '../layouts/PublicLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Public & Auth Pages
import { HomePage } from '../pages/public/HomePage';
import {
  BookRefillPage,
  ServicesOverviewPage,
  TrackOrderPage,
} from '../pages/public/FlameGoPages';
import {
  CustomerBookingsPage,
  CustomerDashboardPage,
  CustomerLayout,
  CustomerPaymentsPage,
  CustomerProfilePage,
} from '../pages/customer/CustomerPortal';
import {
  AboutPage,
  BecomeDistributorPage,
  ContactPage,
  NetworkPage,
  ProductsPage,
  PublicPricingPage,
} from '../pages/public/PublicSubPages';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterDistributorPage,
  RegistrationStatusPage,
  ResetPasswordPage,
  UnauthorizedPage,
} from '../pages/public/AuthPages';

// Shared Feature Modules
import { PricingModule } from '../features/pricing/PricingModule';
import { PurchaseOrderModule } from '../features/purchase-orders/PurchaseOrderModule';
import { EmptyCylinderModule } from '../features/empty-cylinders/EmptyCylinderModule';
import { InvoicesModule } from '../features/invoices/InvoicesModule';
import { ReportsModule } from '../features/reports/ReportsModule';
import DocumentCentreModule from '../features/documents/DocumentCentreModule';
import PlantOperationsModule from '../features/plant/PlantOperationsModule';
import EWayBillModule from '../features/logistics/EWayBillModule';
import ComplaintsExchangeModule from '../features/complaints/ComplaintsExchangeModule';

// Distributor Pages
import {
  DistributorDashboard,
  DistributorInventoryPage,
  DistributorPaymentsPage,
  DistributorTrackingPage,
  NotificationsPage,
  ProfileSettingsPage,
} from '../pages/distributor/DistributorPages';

// Admin Pages
import {
  AdminAuditLogsPage,
  AdminCnfAndWarehousesPage,
  AdminDashboard,
  AdminDealersPage,
  AdminDiscountsPage,
  AdminDistributorsPage,
  AdminNotificationsPage,
  AdminProductsPage,
  AdminRegistrationsPage,
  AdminRolesPage,
  AdminSettingsPage,
  AdminStatesPage,
} from '../pages/admin/AdminPages';

// C&F Pages
import {
  CnfDashboard,
  CnfDealersPage,
  CnfDispatchPage,
  CnfInventoryPage,
  CnfReportsPage,
  CnfTransfersPage,
} from '../pages/cnf/CnfPages';

// Dealer Pages
import {
  DealerDashboard,
  DealerInventoryPage,
  DealerMovementsPage,
  DealerOrdersPage,
  DealerProfilePage,
} from '../pages/dealer/DealerPages';

// Accounts Pages
import {
  AccountsDashboard,
  AccountsReconciliationPage,
  AccountsVerificationPage,
} from '../pages/accounts/AccountsPages';

function ProtectedRoute({ allowedRoles, allowPublicDemo = false, children }) {
  const { isAuthenticated, currentUser } = useAppStore();

  if (allowPublicDemo && !isSupabaseConfigured && !isAuthenticated) {
    return children;
  }
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public Website & Auth */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/book-refill" element={<BookRefillPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/services" element={<ServicesOverviewPage />} />
        <Route path="/support" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/network" element={<NetworkPage />} />
        <Route path="/lpg-pricing" element={<PublicPricingPage />} />
        <Route path="/become-distributor" element={<BecomeDistributorPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterDistributorPage />} />
        <Route path="/registration-status" element={<RegistrationStatusPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>

      {/* Distributor Portal */}
      <Route
        path="/distributor"
        element={
          <ProtectedRoute allowedRoles={[ROLES.DISTRIBUTOR]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DistributorDashboard />} />
        <Route path="purchase-orders" element={<PurchaseOrderModule roleScope={ROLES.DISTRIBUTOR} />} />
        <Route path="pricing" element={<PricingModule />} />
        <Route path="empty-cylinders" element={<EmptyCylinderModule />} />
        <Route path="inventory" element={<DistributorInventoryPage />} />
        <Route path="payments" element={<DistributorPaymentsPage />} />
        <Route path="invoices" element={<InvoicesModule />} />
        <Route path="documents" element={<DocumentCentreModule roleScope="distributor" />} />
        <Route path="tracking" element={<DistributorTrackingPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfileSettingsPage />} />
        <Route path="settings" element={<ProfileSettingsPage />} />
      </Route>

      {/* Super Admin Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="distributors" element={<AdminDistributorsPage />} />
        <Route path="registrations" element={<AdminRegistrationsPage />} />
        <Route path="cnf-agents" element={<AdminCnfAndWarehousesPage mode="cnf" />} />
        <Route path="dealers" element={<AdminDealersPage />} />
        <Route path="states" element={<AdminStatesPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="pricing" element={<PricingModule />} />
        <Route path="discounts" element={<AdminDiscountsPage />} />
        <Route path="purchase-orders" element={<PurchaseOrderModule roleScope={ROLES.SUPER_ADMIN} />} />
        <Route path="warehouses" element={<AdminCnfAndWarehousesPage mode="warehouses" />} />
        <Route path="plant-operations" element={<PlantOperationsModule />} />
        <Route path="empty-cylinders" element={<EmptyCylinderModule />} />
        <Route path="payments" element={<AccountsVerificationPage />} />
        <Route path="invoices" element={<InvoicesModule />} />
        <Route path="eway-bills" element={<EWayBillModule />} />
        <Route path="complaints" element={<ComplaintsExchangeModule />} />
        <Route path="documents" element={<DocumentCentreModule roleScope="all" />} />
        <Route path="reports" element={<ReportsModule />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="roles" element={<AdminRolesPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* C&F Agent Portal */}
      <Route
        path="/cnf"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CNF_AGENT]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<CnfDashboard />} />
        <Route path="orders" element={<PurchaseOrderModule roleScope={ROLES.CNF_AGENT} />} />
        <Route path="plant-operations" element={<PlantOperationsModule />} />
        <Route path="inventory" element={<CnfInventoryPage />} />
        <Route path="dispatch" element={<CnfDispatchPage />} />
        <Route path="eway-bills" element={<EWayBillModule />} />
        <Route path="dealers" element={<CnfDealersPage />} />
        <Route path="transfers" element={<CnfTransfersPage />} />
        <Route path="documents" element={<DocumentCentreModule roleScope="all" />} />
        <Route path="reports" element={<CnfReportsPage />} />
      </Route>

      {/* Dealer Portal */}
      <Route
        path="/dealer"
        element={
          <ProtectedRoute allowedRoles={[ROLES.DEALER]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DealerDashboard />} />
        <Route path="orders" element={<DealerOrdersPage />} />
        <Route path="shipments" element={<DealerOrdersPage shipmentsOnly />} />
        <Route path="inventory" element={<DealerInventoryPage />} />
        <Route path="movements" element={<DealerMovementsPage />} />
        <Route path="invoices" element={<InvoicesModule />} />
        <Route path="complaints" element={<ComplaintsExchangeModule dealerScoped />} />
        <Route path="documents" element={<DocumentCentreModule roleScope="dealer" />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<DealerProfilePage />} />
      </Route>

      {/* Accounts Department Portal */}
      <Route
        path="/accounts"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ACCOUNTS]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AccountsDashboard />} />
        <Route path="verifications" element={<AccountsVerificationPage />} />
        <Route path="reconciliation" element={<AccountsReconciliationPage />} />
        <Route path="history" element={<AccountsVerificationPage />} />
        <Route path="invoices" element={<InvoicesModule />} />
        <Route path="eway-bills" element={<EWayBillModule />} />
        <Route path="documents" element={<DocumentCentreModule roleScope="all" />} />
        <Route path="reports" element={<ReportsModule />} />
      </Route>

      {/* Customer Portal (FlameGo Concept 1 Screen 4) */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER, ROLES.SUPER_ADMIN]} allowPublicDemo>
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboardPage />} />
        <Route path="bookings" element={<CustomerBookingsPage />} />
        <Route path="payments" element={<CustomerPaymentsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

