import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ChevronDown, LogIn, MapPin, Menu, X } from 'lucide-react';
import { DESTINATIONS_CATALOG } from './destinationsCatalog';
import { SuperTravelLogo } from './logo';

interface LandingHeaderProps {
  canInstall?: boolean;
  onInstallApp?: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [destMenuOpen, setDestMenuOpen] = useState(false);
  const [mobileDestOpen, setMobileDestOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDestMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0 focus:outline-none" aria-label="Super Tourist Place Home">
          <SuperTravelLogo height={44} variant="light" />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary Navigation">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setDestMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
              aria-expanded={destMenuOpen}
            >
              India Destinations
              <ChevronDown
                className={`h-4 w-4 transition ${destMenuOpen ? 'rotate-180 text-teal-700' : ''}`}
              />
            </button>

            {destMenuOpen && (
              <div className="fixed left-1/2 top-16 z-50 w-[92vw] max-w-4xl -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      All-India Tourist Destination Guides
                    </p>
                    <p className="text-xs text-slate-500">
                      Select any circuit heading below to view all covered tourist places inside that page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDestMenuOpen(false)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Close
                  </button>
                </div>

                <div className="grid max-h-[65vh] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                  {DESTINATIONS_CATALOG.map((circuit) => (
                    <Link
                      key={circuit.slug}
                      to={`/destinations/${circuit.slug}`}
                      onClick={() => setDestMenuOpen(false)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 transition hover:border-teal-300 hover:bg-teal-50"
                    >
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-extrabold text-slate-900 group-hover:text-teal-800">
                          {circuit.name}
                        </span>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <MapPin className="h-3 w-3 shrink-0 text-teal-600" />
                          {circuit.stateOrArea}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-slate-400 group-hover:text-teal-700">
                        &rarr;
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/crm-benefits"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            CRM Benefits
          </Link>
          <Link
            to="/agency-onboarding"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            Agency Onboarding
          </Link>
          <a
            href="/#pricing"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            Pricing
          </a>
          <Link
            to="/founder"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            Founder
          </Link>
          <Link
            to="/contact"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            Contact
          </Link>
          <a
            href="/#faqs"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
          >
            FAQs
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 sm:flex">
          <Link
            to="/supertravelagency/login?tab=register"
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
          >
            <Building2 className="h-3.5 w-3.5" />
            1-Month Free Trial
          </Link>

          <Link
            to="/supertravelagency/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <LogIn className="h-3.5 w-3.5" />
            CRM Login
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            <button
              type="button"
              onClick={() => setMobileDestOpen((prev) => !prev)}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-left text-sm font-semibold text-slate-800"
            >
              <span>India Destinations</span>
              <ChevronDown className={`h-4 w-4 ${mobileDestOpen ? 'rotate-180' : ''}`} />
            </button>

            {mobileDestOpen && (
              <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                {DESTINATIONS_CATALOG.map((circuit) => (
                  <Link
                    key={circuit.slug}
                    to={`/destinations/${circuit.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-teal-50 hover:text-teal-800"
                  >
                    <span>{circuit.name}</span>
                    <span className="text-teal-700">&rarr;</span>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/crm-benefits"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              CRM Benefits
            </Link>
            <Link
              to="/agency-onboarding"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Agency Onboarding
            </Link>
            <a
              href="/#pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Pricing (1-Month Free Trial)
            </a>
            <Link
              to="/founder"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Founder (Tafazzul Aman)
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Contact &amp; Plan Activation
            </Link>
            <a
              href="/#faqs"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              FAQs
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <Link
              to="/supertravelagency/login?tab=register"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-800"
            >
              <Building2 className="h-4 w-4" />
              Start 1-Month Free Trial
            </Link>
            <Link
              to="/supertravelagency/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white"
            >
              <LogIn className="h-4 w-4" />
              Login to Super Travel Agency CRM
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
