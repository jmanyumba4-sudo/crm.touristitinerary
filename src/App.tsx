import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BrandingProvider } from './context/BrandingContext';
import { ToastProvider } from './context/ToastContext';
import { getCrmBasePath } from './lib/agencySlug';
import { getStoredGasToken } from './lib/api';
import { LandingPage } from './pages/LandingPage';

// Lazy-load secondary & CRM bundles so the public landing page loads fast
const DestinationGuidePage = lazy(() =>
  import('./pages/DestinationGuidePage').then((m) => ({ default: m.DestinationGuidePage }))
);
const CrmBenefitsPage = lazy(() =>
  import('./pages/CrmBenefitsPage').then((m) => ({ default: m.CrmBenefitsPage }))
);
const AgencyOnboardingPage = lazy(() =>
  import('./pages/AgencyOnboardingPage').then((m) => ({ default: m.AgencyOnboardingPage }))
);
const FounderPage = lazy(() =>
  import('./pages/FounderPage').then((m) => ({ default: m.FounderPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsConditionsPage = lazy(() =>
  import('./pages/TermsConditionsPage').then((m) => ({ default: m.TermsConditionsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const PublicPricingPage = lazy(() =>
  import('./pages/PublicPricingPage').then((m) => ({ default: m.PublicPricingPage }))
);
const FeatureDetailPage = lazy(() =>
  import('./pages/FeatureDetailPage').then((m) => ({ default: m.FeatureDetailPage }))
);
const Layout = lazy(() => import('./components/Layout').then((m) => ({ default: m.Layout })));
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const NewInquiryPage = lazy(() =>
  import('./pages/NewInquiryPage').then((m) => ({ default: m.NewInquiryPage }))
);
const ClientsPage = lazy(() =>
  import('./pages/ClientsPage').then((m) => ({ default: m.ClientsPage }))
);
const DestinationsPage = lazy(() =>
  import('./pages/DestinationsPage').then((m) => ({ default: m.DestinationsPage }))
);
const HotelsPage = lazy(() =>
  import('./pages/HotelsPage').then((m) => ({ default: m.HotelsPage }))
);
const VehiclesPage = lazy(() =>
  import('./pages/VehiclesPage').then((m) => ({ default: m.VehiclesPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const PlansPricingPage = lazy(() =>
  import('./pages/PlansPricingPage').then((m) => ({ default: m.PlansPricingPage }))
);
const QuotationGeneratorPage = lazy(() =>
  import('./pages/QuotationGeneratorPage').then((m) => ({ default: m.QuotationGeneratorPage }))
);
const QuotationHistoryPage = lazy(() =>
  import('./pages/QuotationHistoryPage').then((m) => ({ default: m.QuotationHistoryPage }))
);
const BrandingSettingsPage = lazy(() =>
  import('./pages/BrandingSettingsPage').then((m) => ({ default: m.BrandingSettingsPage }))
);
const DriveStoragePage = lazy(() =>
  import('./pages/DriveStoragePage').then((m) => ({ default: m.DriveStoragePage }))
);
const UserManagementPage = lazy(() =>
  import('./pages/UserManagementPage').then((m) => ({ default: m.UserManagementPage }))
);
const AccountSettingsPage = lazy(() =>
  import('./pages/AccountSettingsPage').then((m) => ({ default: m.AccountSettingsPage }))
);
const WhatsAppIntegrationPage = lazy(() =>
  import('./pages/WhatsAppIntegrationPage').then((m) => ({ default: m.WhatsAppIntegrationPage }))
);
const RevenueIncentivesPage = lazy(() =>
  import('./pages/RevenueIncentivesPage').then((m) => ({ default: m.RevenueIncentivesPage }))
);
const CustomItinerariesPage = lazy(() =>
  import('./pages/CustomItinerariesPage').then((m) => ({ default: m.CustomItinerariesPage }))
);
const ConfirmedDispatchesPage = lazy(() =>
  import('./pages/ConfirmedDispatchesPage').then((m) => ({ default: m.ConfirmedDispatchesPage }))
);
const GstInvoicesPage = lazy(() =>
  import('./pages/GstInvoicesPage').then((m) => ({ default: m.GstInvoicesPage }))
);
const PdfTemplatesGalleryPage = lazy(() =>
  import('./pages/PdfTemplatesGalleryPage').then((m) => ({ default: m.PdfTemplatesGalleryPage }))
);
const ErpPage = lazy(() =>
  import('./pages/ErpPage').then((m) => ({ default: m.ErpPage }))
);

const RouteFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
    Loading...
  </div>
);

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  adminOnly?: boolean;
}> = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Verifying secure session...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to={getCrmBasePath(user)} replace />;
  }
  return <>{children}</>;
};

const PublicLoginRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const hasStoredGasToken = Boolean(getStoredGasToken());
  if (user) {
    return <Navigate to={getCrmBasePath(user)} replace />;
  }
  if (loading && hasStoredGasToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 text-sm">
        Restoring CRM session...
      </div>
    );
  }
  return <LoginPage />;
};

const crmPortalChildRoutes = (
  <>
    <Route index element={<DashboardPage />} />
    <Route path="inquiries/new" element={<NewInquiryPage />} />
    <Route path="clients" element={<ClientsPage />} />
    <Route path="destinations" element={<DestinationsPage />} />
    <Route path="hotels" element={<HotelsPage />} />
    <Route path="vehicles" element={<VehiclesPage />} />
    <Route path="pricing" element={<PricingPage />} />
    <Route path="plans" element={<PlansPricingPage />} />
    <Route path="quotations/new" element={<QuotationGeneratorPage />} />
    <Route path="quotations" element={<QuotationHistoryPage />} />
    <Route path="templates" element={<PdfTemplatesGalleryPage />} />
    <Route path="itineraries" element={<CustomItinerariesPage />} />
    <Route path="confirmations" element={<ConfirmedDispatchesPage />} />
    <Route path="revenue" element={<RevenueIncentivesPage />} />
    <Route path="erp" element={<ErpPage />} />
    <Route path="gst-invoices" element={<GstInvoicesPage />} />
    <Route path="whatsapp" element={<WhatsAppIntegrationPage />} />
    <Route path="drive-storage" element={<DriveStoragePage />} />
    <Route
      path="branding"
      element={
        <ProtectedRoute adminOnly>
          <BrandingSettingsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="users"
      element={
        <ProtectedRoute adminOnly>
          <UserManagementPage />
        </ProtectedRoute>
      }
    />
    <Route path="account" element={<AccountSettingsPage />} />
  </>
);

export const App: React.FC = () => {
  const isDedicatedCrmHost =
    typeof window !== 'undefined' && window.location.hostname === 'crm-touristitinerary.vercel.app';

  return (
    <ToastProvider>
      <AuthProvider>
        <BrandingProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Website: Super Tourist Place (on dedicated CRM host, open CRM login directly) */}
                <Route
                  path="/"
                  element={
                    isDedicatedCrmHost ? (
                      <Navigate to="/login" replace />
                    ) : (
                      <LandingPage />
                    )
                  }
                />
                <Route path="/destinations/:slug" element={<DestinationGuidePage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/pricing" element={<PublicPricingPage />} />
                <Route path="/features/:slug" element={<FeatureDetailPage />} />
                <Route path="/crm-benefits" element={<CrmBenefitsPage />} />
                <Route path="/agency-onboarding" element={<AgencyOnboardingPage />} />
                <Route path="/founder" element={<FounderPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<PublicLoginRoute />} />

                {/* Legacy & Dynamic Agency-Slug CRM Portals (e.g. /himalayan-voyages/erp) */}
                <Route path="/supertravelagency/login" element={<Navigate to="/login" replace />} />
                <Route
                  path="/supertravelagency"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  {crmPortalChildRoutes}
                </Route>
                <Route
                  path="/:agencySlug"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  {crmPortalChildRoutes}
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </BrandingProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
