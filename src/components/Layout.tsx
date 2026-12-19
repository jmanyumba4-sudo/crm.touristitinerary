import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Users,
  MapPin,
  Building2,
  Car,
  Calculator,
  FileText,
  History,
  Palette,
  UserCog,
  KeyRound,
  LogOut,
  Menu,
  X,
  CreditCard,
  HardDrive,
  Download,
  CheckCircle2,
  BookOpen,
  MessageCircle,
  ChevronDown,
  ShoppingCart,
  ShoppingBag,
  Wallet,
  IndianRupee,
  Percent,
  BarChart3,
  List,
  Ticket,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import { preloadAllCrmBundles } from '../lib/preloadCrm';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type WorkspaceMode = 'erp' | 'crm';

interface ErpSubItem {
  to: string;
  label: string;
  show?: boolean;
}

interface ErpMenuGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: ErpSubItem[];
}

const MODE_STORAGE_KEY = 'sta_sidebar_workspace_mode';

function isErpRoutePath(pathname: string): boolean {
  return (
    pathname.includes('/erp') ||
    pathname.includes('/gst-invoices') ||
    pathname.includes('/revenue') ||
    pathname.includes('/users') ||
    pathname.includes('/branding')
  );
}

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { basePath, crmPath } = useCrmPath();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(() => {
    if (isErpRoutePath(location.pathname)) return 'erp';
    try {
      const saved = sessionStorage.getItem(MODE_STORAGE_KEY);
      if (saved === 'erp' || saved === 'crm') return saved;
    } catch {
      // Ignore storage restrictions
    }
    return 'crm';
  });

  const [openErpGroup, setOpenErpGroup] = useState<string | null>('gst');

  useEffect(() => {
    preloadAllCrmBundles();
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  // Auto-align mode when navigating straight to dedicated ERP/GST or CRM-exclusive paths
  useEffect(() => {
    if (location.pathname.includes('/erp') || location.pathname.includes('/gst-invoices') || location.pathname.includes('/revenue')) {
      setWorkspaceMode('erp');
      try {
        sessionStorage.setItem(MODE_STORAGE_KEY, 'erp');
      } catch {
        // Ignore
      }
    } else if (
      location.pathname.includes('/inquiries') ||
      location.pathname.includes('/clients') ||
      location.pathname.includes('/quotations') ||
      location.pathname.includes('/templates') ||
      location.pathname.includes('/itineraries') ||
      location.pathname.includes('/whatsapp')
    ) {
      setWorkspaceMode('crm');
      try {
        sessionStorage.setItem(MODE_STORAGE_KEY, 'crm');
      } catch {
        // Ignore
      }
    }
  }, [location.pathname]);

  const isAdmin = user?.role === 'admin';
  const perms = user?.permissions;

  const crmNavItems = useMemo(
    () =>
      [
        { to: crmPath(), label: 'Dashboard', icon: LayoutDashboard, show: true },
        {
          to: crmPath('inquiries/new'),
          label: 'New Inquiry',
          icon: PlusCircle,
          show: Boolean(isAdmin || perms?.can_create_inquiry),
        },
        { to: crmPath('clients'), label: 'Client Management', icon: Users, show: true },
        {
          to: crmPath('quotations/new'),
          label: 'Quotation Generator',
          icon: FileText,
          show: Boolean(isAdmin || perms?.can_create_quotations),
        },
        { to: crmPath('quotations'), label: 'Quotation History', icon: History, show: true },
        { to: crmPath('itineraries'), label: 'Custom Itineraries', icon: BookOpen, show: true },
        { to: crmPath('confirmations'), label: 'Hotel & Driver Dispatch', icon: CheckCircle2, show: true },
        { to: crmPath('whatsapp'), label: 'WhatsApp Integration', icon: MessageCircle, show: true },
        { to: crmPath('templates'), label: 'PDF Templates (24 Demos)', icon: Palette, show: true },
        { to: crmPath('destinations'), label: 'Destinations', icon: MapPin, show: true },
        { to: crmPath('hotels'), label: 'Hotels', icon: Building2, show: true },
        { to: crmPath('vehicles'), label: 'Vehicles', icon: Car, show: true },
        { to: crmPath('pricing'), label: 'Pricing Management', icon: Calculator, show: true },
        { to: crmPath('plans'), label: 'CRM Plans & Pricing', icon: CreditCard, show: true },
        {
          to: crmPath('drive-storage'),
          label: user?.drive_folder_url ? 'Google Drive (Connected)' : 'Google Drive & Backup',
          icon: HardDrive,
          show: true,
        },
        { to: crmPath('account'), label: 'Account Settings', icon: KeyRound, show: true },
      ].filter((item) => item.show),
    [crmPath, isAdmin, perms?.can_create_inquiry, perms?.can_create_quotations, user?.drive_folder_url]
  );

  const erpGroups: ErpMenuGroup[] = useMemo(
    () => [
      {
        id: 'billing',
        label: 'Billing',
        icon: ShoppingCart,
        items: [
          { to: crmPath('gst-invoices?new=1'), label: 'Create GST Tax Invoice' },
          { to: crmPath('erp?tab=receivables'), label: 'Tour Booking Bills' },
          { to: crmPath('quotations'), label: 'Convert Quote to Bill' },
        ],
      },
      {
        id: 'purchase',
        label: 'Purchase',
        icon: ShoppingBag,
        items: [
          { to: crmPath('erp?tab=payables'), label: 'Hotel & Cab Purchases' },
          { to: crmPath('erp?tab=expenses'), label: 'Agency Expense Entries' },
        ],
      },
      {
        id: 'voucher',
        label: 'Voucher',
        icon: Ticket,
        items: [
          { to: crmPath('confirmations'), label: 'Hotel & Driver Vouchers' },
          { to: crmPath('erp?tab=receivables'), label: 'Payment Receipt Vouchers' },
        ],
      },
      {
        id: 'accounts',
        label: 'Accounts',
        icon: Wallet,
        items: [
          { to: crmPath('erp'), label: 'Live Profit & Loss Statement' },
          { to: crmPath('revenue'), label: 'Revenue & Cash Flow' },
        ],
      },
      {
        id: 'outstanding',
        label: 'Outstanding',
        icon: IndianRupee,
        items: [
          { to: crmPath('erp?tab=receivables'), label: 'Client Receivables (Due)' },
          { to: crmPath('erp?tab=payables'), label: 'Vendor Payables (Due)' },
        ],
      },
      {
        id: 'gst',
        label: 'GST & Taxation',
        icon: Percent,
        items: [
          { to: crmPath('gst-invoices'), label: 'GST Invoices & Tax Register' },
          { to: crmPath('gst-invoices?new=1'), label: 'CGST / SGST / IGST Builder' },
        ],
      },
      {
        id: 'sales-reports',
        label: 'Sales Reports',
        icon: BarChart3,
        items: [
          { to: crmPath('revenue'), label: 'Monthly Sales & Incentives' },
          { to: crmPath('erp'), label: 'Turnover & Margin Report' },
        ],
      },
      {
        id: 'master',
        label: 'Master',
        icon: List,
        items: [
          { to: crmPath('destinations'), label: 'Destinations Master' },
          { to: crmPath('hotels'), label: 'Hotels Rate Master' },
          { to: crmPath('vehicles'), label: 'Vehicles Rate Master' },
          { to: crmPath('pricing'), label: 'Pricing & Markup Rules' },
        ],
      },
      {
        id: 'user-management',
        label: 'User Management',
        icon: UserCog,
        items: [
          { to: crmPath('users'), label: 'Staff Roles & Access', show: isAdmin },
          { to: crmPath('branding'), label: 'Agency GSTIN & Branding', show: isAdmin },
          { to: crmPath('drive-storage'), label: 'Google Drive Storage' },
          { to: crmPath('account'), label: 'Account Security' },
        ].filter((item) => item.show !== false),
      },
    ],
    [crmPath, isAdmin]
  );

  // Auto-open the matching ERP accordion when URL changes
  useEffect(() => {
    const currentFull = `${location.pathname}${location.search}`;
    const matched = erpGroups.find((g) =>
      g.items.some((it) => currentFull === it.to || location.pathname === it.to.split('?')[0])
    );
    if (matched) {
      setOpenErpGroup(matched.id);
    }
  }, [location.pathname, location.search, erpGroups]);

  if (!user) return null;

  const switchMode = (nextMode: WorkspaceMode) => {
    setWorkspaceMode(nextMode);
    try {
      sessionStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore
    }
    if (nextMode === 'erp') {
      if (!isErpRoutePath(location.pathname)) {
        navigate(crmPath('erp'));
      }
    } else if (isErpRoutePath(location.pathname)) {
      navigate(crmPath());
    }
  };

  const handleInstallApplication = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
        showToast('Super Travel Agency app installed cleanly!', 'success');
      }
      return;
    }
    showToast(
      'In Chrome, click the Install App icon in the address bar (or Menu -> Cast, save, and share -> Install page as app).',
      'info'
    );
  };

  const handleLogout = () => {
    void logout();
    navigate('/login', { replace: true });
  };

  const isSubItemActive = (target: string): boolean => {
    const [targetPath, targetQuery] = target.split('?');
    if (location.pathname !== targetPath) return false;
    if (targetQuery) {
      return location.search === `?${targetQuery}`;
    }
    return location.search === '' || location.search === '?tab=overview';
  };

  const activeColor = branding.primary_color || '#0f766e';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
        <img
          src={branding.logo_data_url || '/images/tourist-itinerary-logo.png'}
          alt={branding.agency_name || 'Tourist Itinerary'}
          className="h-10 w-auto max-w-[104px] rounded-lg object-contain bg-white p-1 shrink-0"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">
            {branding.agency_name || 'touristitinerary'}
          </p>
          <p className="truncate text-[10px] text-teal-300 font-medium">Founder: Tafazzul Aman</p>
        </div>
      </div>

      {/* Dual Mode Switcher: [ ERP ] | [ CRM ] */}
      <div className="px-3 pt-3 pb-1">
        <div
          className="grid grid-cols-2 gap-1 rounded-xl bg-slate-800/90 p-1 border border-slate-700/70"
          role="tablist"
          aria-label="Workspace Switcher"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workspaceMode === 'erp'}
            onClick={() => switchMode('erp')}
            className={`rounded-lg py-1.5 text-xs font-bold tracking-wide transition-all cursor-pointer ${
              workspaceMode === 'erp'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            ERP
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspaceMode === 'crm'}
            onClick={() => switchMode('crm')}
            className={`rounded-lg py-1.5 text-xs font-bold tracking-wide transition-all cursor-pointer ${
              workspaceMode === 'crm'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            CRM
          </button>
        </div>
      </div>

      {/* Sidebar Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-2.5 space-y-1">
        {workspaceMode === 'crm' ? (
          crmNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === basePath || item.to === crmPath('quotations')}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
                style={({ isActive }) =>
                  isActive ? { backgroundColor: activeColor } : undefined
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })
        ) : (
          <>
            {/* ERP Overview Dashboard Button */}
            <NavLink
              to={crmPath('erp')}
              end
              onClick={() => setMobileOpen(false)}
              className={() => {
                const isDashActive =
                  location.pathname === crmPath('erp') &&
                  (!location.search || location.search === '?tab=overview');
                return `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isDashActive
                    ? 'text-white shadow-xs'
                    : 'text-slate-200 bg-slate-800/40 hover:bg-slate-800 hover:text-white'
                }`;
              }}
              style={() => {
                const isDashActive =
                  location.pathname === crmPath('erp') &&
                  (!location.search || location.search === '?tab=overview');
                return isDashActive ? { backgroundColor: activeColor } : undefined;
              }}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span className="truncate">Dashboard</span>
            </NavLink>

            {/* Expandable ERP & GST Accordion Groups */}
            <div className="pt-1 space-y-1">
              {erpGroups.map((group) => {
                const GroupIcon = group.icon;
                const isOpen = openErpGroup === group.id;
                const hasActiveChild = group.items.some((it) => isSubItemActive(it.to));
                return (
                  <div key={group.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setOpenErpGroup(isOpen ? null : group.id)}
                      aria-expanded={isOpen}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                        hasActiveChild || isOpen
                          ? 'bg-slate-800/80 text-white'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <GroupIcon className="h-4 w-4 shrink-0 text-teal-300" />
                        <span className="truncate">{group.label}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180 text-white' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="ml-4 pl-3 border-l border-slate-700/80 space-y-0.5 py-1">
                        {group.items.map((sub) => {
                          const subActive = isSubItemActive(sub.to);
                          return (
                            <Link
                              key={`${group.id}-${sub.to}-${sub.label}`}
                              to={sub.to}
                              onClick={() => setMobileOpen(false)}
                              className={`block rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                subActive
                                  ? 'text-white font-semibold'
                                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                              }`}
                              style={subActive ? { backgroundColor: activeColor } : undefined}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                Connected Modules
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300">
                Sales · Accounts · GST · CRM
              </p>
            </div>
          </>
        )}
      </nav>

      {/* Bottom Profile & Session Footer */}
      <div className="border-t border-slate-800 p-3.5 space-y-2">
        <div className="rounded-xl bg-slate-800/70 px-3 py-2">
          <p className="truncate text-xs font-semibold text-white">{user.full_name}</p>
          <p className="truncate text-[11px] text-slate-400">
            {user.role === 'admin' ? 'Company Admin' : 'Staff'} •{' '}
            {user.storage_mode === 'company_drive' ? 'Drive Vault' : 'Platform D1'}
          </p>
          <Link
            to={crmPath('drive-storage')}
            onClick={() => setMobileOpen(false)}
            className={`mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold ${
              user.drive_folder_url
                ? 'text-emerald-400 hover:text-emerald-300'
                : 'text-amber-300 hover:text-amber-200'
            }`}
          >
            <HardDrive className="h-3 w-3" />
            {user.drive_folder_url ? 'Google Drive Connected ✓' : 'Connect Google Drive →'}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleInstallApplication}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-2 py-1.5 text-[11px] font-semibold text-teal-300 hover:bg-teal-500/20 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            PWA App
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {typeof window !== 'undefined' && window.location.hostname === 'crm-touristitinerary.vercel.app' ? (
          <a
            href="https://touristitinerary.vercel.app/"
            className="block text-center rounded-lg border border-slate-800 py-1 text-[10px] font-medium text-slate-400 hover:text-white hover:bg-slate-800"
          >
            View Super Travel Website
          </a>
        ) : (
          <Link
            to="/"
            className="block text-center rounded-lg border border-slate-800 py-1 text-[10px] font-medium text-slate-400 hover:text-white hover:bg-slate-800"
          >
            View Super Travel Website
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50 w-72 max-w-full h-full">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-3 py-2.5 lg:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => switchMode('erp')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  workspaceMode === 'erp' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                ERP
              </button>
              <button
                type="button"
                onClick={() => switchMode('crm')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  workspaceMode === 'crm' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                CRM
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <NavLink
              to={workspaceMode === 'erp' ? crmPath('gst-invoices?new=1') : crmPath('quotations/new')}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: activeColor }}
            >
              {workspaceMode === 'erp' ? '+ GST Bill' : '+ Quote'}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
