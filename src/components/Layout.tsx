import React, { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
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
  TrendingUp,
  CheckCircle2,
  BookOpen,
  Receipt,
  MessageCircle,
  Layers,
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

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { basePath, crmPath } = useCrmPath();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    preloadAllCrmBundles();
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (!user) return null;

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

  const isAdmin = user.role === 'admin';
  const perms = user.permissions;

  const navItems = [
    { to: crmPath(), label: 'Dashboard', icon: LayoutDashboard, show: true },
    {
      to: crmPath('inquiries/new'),
      label: 'New Inquiry',
      icon: PlusCircle,
      show: isAdmin || perms.can_create_inquiry,
    },
    { to: crmPath('clients'), label: 'Client Management', icon: Users, show: true },
    {
      to: crmPath('quotations/new'),
      label: 'Quotation Generator',
      icon: FileText,
      show: isAdmin || perms.can_create_quotations,
    },
    { to: crmPath('quotations'), label: 'Quotation History', icon: History, show: true },
    { to: crmPath('erp'), label: 'ERP & Accounts', icon: Layers, show: true },
    { to: crmPath('templates'), label: 'PDF Templates (24 Demos)', icon: Palette, show: true },
    { to: crmPath('itineraries'), label: 'Custom Itineraries', icon: BookOpen, show: true },
    { to: crmPath('confirmations'), label: 'Hotel & Driver Dispatch', icon: CheckCircle2, show: true },
    { to: crmPath('revenue'), label: 'Revenue & Staff Incentives', icon: TrendingUp, show: true },
    { to: crmPath('gst-invoices'), label: 'GST Invoices & Tax Due', icon: Receipt, show: true },
    { to: crmPath('whatsapp'), label: 'WhatsApp Integration', icon: MessageCircle, show: true },
    { to: crmPath('destinations'), label: 'Destinations', icon: MapPin, show: true },
    { to: crmPath('hotels'), label: 'Hotels', icon: Building2, show: true },
    { to: crmPath('vehicles'), label: 'Vehicles', icon: Car, show: true },
    { to: crmPath('pricing'), label: 'Pricing Management', icon: Calculator, show: true },
    { to: crmPath('plans'), label: 'CRM Plans & Pricing', icon: CreditCard, show: true },
    {
      to: crmPath('drive-storage'),
      label: user.drive_folder_url ? 'Google Drive (Connected)' : 'Google Drive & Backup',
      icon: HardDrive,
      show: true,
    },
    { to: crmPath('branding'), label: 'Branding Settings', icon: Palette, show: isAdmin },
    { to: crmPath('users'), label: 'User Management', icon: UserCog, show: isAdmin },
    { to: crmPath('account'), label: 'Account Settings', icon: KeyRound, show: true },
  ].filter((item) => item.show);

  const handleLogout = () => {
    void logout();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
        <img
          src={branding.logo_data_url || '/images/super-tourist-place-logo.png'}
          alt={branding.agency_name || 'Super Travel Agency'}
          className="h-11 w-auto max-w-[110px] rounded-lg object-contain bg-white p-1 shrink-0"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">Super Travel Agency</p>
          <p className="truncate text-[11px] text-teal-300 font-medium">Founder: Tafazzul Aman</p>
          <p className="truncate text-[10px] text-slate-400">
            Active: {branding.agency_name || user.company_name}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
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
                isActive ? { backgroundColor: branding.primary_color || '#0f766e' } : undefined
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 space-y-2">
        <div className="rounded-xl bg-slate-800/70 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-white">{user.full_name}</p>
          <p className="truncate text-xs text-slate-400">
            {user.role === 'admin' ? 'Company Admin' : 'Staff'} •{' '}
            {user.storage_mode === 'company_drive' ? 'Drive Vault' : 'Platform D1'}
          </p>
          <Link
            to={crmPath('drive-storage')}
            className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold ${
              user.drive_folder_url ? 'text-emerald-400 hover:text-emerald-300' : 'text-amber-300 hover:text-amber-200'
            }`}
          >
            <HardDrive className="h-3 w-3" />
            {user.drive_folder_url ? 'Google Drive Connected ✓' : 'Connect Google Drive →'}
          </Link>
        </div>
        <button
          type="button"
          onClick={handleInstallApplication}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-teal-500/40 bg-teal-500/10 px-3 py-2 text-xs font-semibold text-teal-300 hover:bg-teal-500/20 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Install Application (PWA)
        </button>
        {typeof window !== 'undefined' && window.location.hostname === 'crm-touristitinerary.vercel.app' ? (
          <a
            href="https://touristitinerary.vercel.app/"
            className="block text-center rounded-lg border border-slate-800 py-1.5 text-[11px] font-medium text-slate-400 hover:text-white hover:bg-slate-800"
          >
            View Super Travel Website
          </a>
        ) : (
          <Link
            to="/"
            className="block text-center rounded-lg border border-slate-800 py-1.5 text-[11px] font-medium text-slate-400 hover:text-white hover:bg-slate-800"
          >
            View Super Travel Website
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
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
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="truncate font-bold text-slate-900 text-sm px-2">
            Super Travel Agency
          </span>
          <NavLink
            to={crmPath('quotations/new')}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: branding.primary_color || '#0f766e' }}
          >
            + Quote
          </NavLink>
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
