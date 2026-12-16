let loginPreloaded = false;
let crmCorePreloaded = false;
let crmAllPreloaded = false;

export function preloadLoginBundle(): void {
  if (loginPreloaded) return;
  loginPreloaded = true;
  import('../pages/LoginPage').catch(() => {
    loginPreloaded = false;
  });
}

export function preloadCrmCoreBundles(): void {
  if (crmCorePreloaded) return;
  crmCorePreloaded = true;
  Promise.all([
    import('../components/Layout'),
    import('../pages/DashboardPage'),
    import('../pages/ErpPage'),
    import('../pages/ClientsPage'),
    import('../pages/QuotationGeneratorPage'),
  ]).catch(() => {
    crmCorePreloaded = false;
  });
}

export function preloadAllCrmBundles(): void {
  preloadCrmCoreBundles();
  if (crmAllPreloaded) return;
  crmAllPreloaded = true;
  const run = () => {
    Promise.all([
      import('../pages/NewInquiryPage'),
      import('../pages/QuotationHistoryPage'),
      import('../pages/PdfTemplatesGalleryPage'),
      import('../pages/CustomItinerariesPage'),
      import('../pages/ConfirmedDispatchesPage'),
      import('../pages/RevenueIncentivesPage'),
      import('../pages/GstInvoicesPage'),
      import('../pages/WhatsAppIntegrationPage'),
      import('../pages/DestinationsPage'),
      import('../pages/HotelsPage'),
      import('../pages/VehiclesPage'),
      import('../pages/PricingPage'),
      import('../pages/PlansPricingPage'),
      import('../pages/DriveStoragePage'),
      import('../pages/BrandingSettingsPage'),
      import('../pages/UserManagementPage'),
      import('../pages/AccountSettingsPage'),
    ]).catch(() => {
      crmAllPreloaded = false;
    });
  };

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(run);
  } else {
    setTimeout(run, 150);
  }
}
