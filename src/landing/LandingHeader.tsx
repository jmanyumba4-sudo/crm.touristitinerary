import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { FEATURE_NAV_ITEMS } from './landingNavigation';
import { SuperTravelLogo } from './logo';
import { CrmActionLink } from './CrmActionLink';

interface LandingHeaderProps {
  canInstall?: boolean;
  onInstallApp?: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6DFD2]/80 bg-[#FBF8F3]/95 text-[#10282B] backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
        <Link
          to="/"
          className="shrink-0 no-underline focus:outline-none"
          aria-label="touristitinerary.vercel.app — Travel Agency CRM Home"
        >
          <SuperTravelLogo height={44} variant="light" />
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden flex-wrap items-center gap-6 text-[15px] font-medium md:flex"
          aria-label="Primary Navigation"
        >
          <div className="landing-dd">
            <Link
              to="/#features"
              className="inline-flex items-center py-2.5 text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
            >
              Features
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10282B"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="ml-1 inline-block"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </Link>
            <div className="landing-dd-menu">
              <div className="landing-dd-in">
                {FEATURE_NAV_ITEMS.map((item) => (
                  <Link key={item.slug} to={item.to}>
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link
            to="/how-it-works"
            className="text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
          >
            How it works
          </Link>
          <Link
            to="/pricing"
            className="text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
          >
            Pricing
          </Link>
          <Link
            to="/#faq"
            className="text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
          >
            FAQ
          </Link>
          <Link
            to="/founder"
            className="text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
          >
            Founder
          </Link>
          <CrmActionLink
            to="/login"
            className="text-[#10282B] no-underline transition hover:text-[#0B6B6A]"
          >
            Login
          </CrmActionLink>
          <CrmActionLink
            to="/login?tab=register"
            className="rounded-[10px] bg-[#0B6B6A] px-5 py-2.5 font-semibold text-white no-underline shadow-sm transition hover:bg-[#08504F] hover:text-white"
          >
            Start free trial
          </CrmActionLink>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-[10px] border border-[#E6DFD2] bg-white p-2 text-[#10282B] md:hidden"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-t border-[#E6DFD2] bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-2 text-[15px]" aria-label="Mobile Navigation">
            <button
              type="button"
              onClick={() => setMobileFeaturesOpen((prev) => !prev)}
              className="flex items-center justify-between rounded-[10px] bg-[#FBF8F3] px-3 py-2.5 text-left font-semibold text-[#10282B]"
            >
              <span>Features</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10282B"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition ${mobileFeaturesOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {mobileFeaturesOpen && (
              <div className="flex flex-col gap-1 rounded-[12px] border border-[#E6DFD2] bg-[#FBF8F3] p-2">
                {FEATURE_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.slug}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[8px] px-3 py-2 text-[14px] text-[#10282B] no-underline hover:bg-[#E3EFEE]"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[#10282B] no-underline hover:bg-[#E3EFEE]"
            >
              How it works
            </Link>
            <Link
              to="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[#10282B] no-underline hover:bg-[#E3EFEE]"
            >
              Pricing
            </Link>
            <Link
              to="/#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[#10282B] no-underline hover:bg-[#E3EFEE]"
            >
              FAQ
            </Link>
            <Link
              to="/founder"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[#10282B] no-underline hover:bg-[#E3EFEE]"
            >
              Founder
            </Link>
            <CrmActionLink
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 font-medium text-[#10282B] no-underline hover:bg-[#E3EFEE]"
            >
              Login
            </CrmActionLink>
            <CrmActionLink
              to="/login?tab=register"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-[10px] bg-[#0B6B6A] px-5 py-3 text-center font-semibold text-white no-underline"
            >
              Start free trial
            </CrmActionLink>
          </nav>
        </div>
      )}
    </header>
  );
};
