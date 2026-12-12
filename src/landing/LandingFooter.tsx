import React from 'react';
import { Link } from 'react-router-dom';
import { SuperTravelLogo } from './logo';

export const LandingFooter: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <SuperTravelLogo height={44} variant="dark" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              <strong className="text-white">Super Tourist Place</strong> &mdash; Discover More.
              Travel Better. India&rsquo;s dedicated Pan-India destination showcase connected directly
              to <strong className="text-white">Super Travel Agency CRM</strong> with an ultra-easy
              interface, custom agency logo branding, and a <strong className="text-teal-300">1-Month Free Trial</strong> (Full Access).
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-teal-300">
                1-Month Free Trial
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-slate-200">
                Easy Beginner-Friendly UI
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-slate-200">
                Your Logo on Every PDF
              </span>
            </div>
            <p className="mt-4 text-xs font-medium text-teal-400">
              Founder: <span className="text-white">Tafazzul Aman</span> &middot; CRM Portal:{' '}
              <span className="text-white">Super Travel Agency</span>
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Follow Us:
              </span>
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:bg-teal-500/15 hover:text-teal-300"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V5c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3H10v8h3.5Z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:bg-teal-500/15 hover:text-teal-300"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X.com"
                title="X.com"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:bg-teal-500/15 hover:text-teal-300"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                title="YouTube"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:bg-teal-500/15 hover:text-teal-300"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Popular Indian Destination
            </h3>
            <ul className="mt-4 space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/destinations/sikkim" className="hover:text-teal-400">
                  Sikkim
                </Link>
              </li>
              <li>
                <Link to="/destinations/darjeeling" className="hover:text-teal-400">
                  Darjeeling
                </Link>
              </li>
              <li>
                <Link to="/destinations/kashmir-ladakh" className="hover:text-teal-400">
                  Kashmir &amp; Ladakh
                </Link>
              </li>
              <li>
                <Link to="/destinations/himachal-uttarakhand" className="hover:text-teal-400">
                  Himachal Pradesh &amp; Uttarakhand
                </Link>
              </li>
              <li>
                <Link to="/destinations/meghalaya-assam" className="hover:text-teal-400">
                  Meghalaya &amp; Assam
                </Link>
              </li>
              <li>
                <Link to="/destinations/arunachal-northeast" className="hover:text-teal-400">
                  Arunachal Pradesh
                </Link>
              </li>
              <li>
                <Link to="/destinations/rajasthan-gujarat" className="hover:text-teal-400">
                  Rajasthan &amp; Gujarat
                </Link>
              </li>
              <li>
                <Link to="/destinations/goa-maharashtra" className="hover:text-teal-400">
                  Goa &amp; Maharashtra
                </Link>
              </li>
              <li>
                <Link to="/destinations/kerala-karnataka" className="hover:text-teal-400">
                  Kerala &amp; Karnataka
                </Link>
              </li>
              <li>
                <Link to="/destinations/andaman-lakshadweep" className="hover:text-teal-400">
                  Andaman &amp; Lakshadweep
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Agency CRM &amp; Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/crm-benefits" className="text-slate-300 hover:text-teal-400">
                  Why Travel Agencies Need CRM
                </Link>
              </li>
              <li>
                <Link to="/agency-onboarding" className="text-slate-300 hover:text-teal-400">
                  1-Month Free Trial &amp; Onboarding
                </Link>
              </li>
              <li>
                <a href="/#pricing" className="text-slate-300 hover:text-teal-400">
                  Pricing Plans (&#8377;2,000/mo &middot; &#8377;6,000/yr)
                </a>
              </li>
              <li>
                <Link to="/founder" className="text-slate-300 hover:text-teal-400">
                  About Founder (Tafazzul Aman)
                </Link>
              </li>
              <li>
                <a href="/#agency-branding" className="text-slate-300 hover:text-teal-400">
                  Why Agency Logo Matters
                </a>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 hover:text-teal-400">
                  Contact Us (supertouristplace@gmail.com)
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-slate-300 hover:text-teal-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="text-slate-300 hover:text-teal-400">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/supertravelagency/login" className="text-teal-300 font-semibold hover:text-teal-200">
                  CRM Login &rarr;
                </Link>
              </li>
              <li>
                <Link
                  to="/supertravelagency/login?tab=register"
                  className="text-slate-300 hover:text-teal-400"
                >
                  Register Travel Business
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-400 sm:grid-cols-4">
          <div>
            <strong className="block text-white">100% India Coverage</strong>
            <span>All states, hills, beaches &amp; islands built in</span>
          </div>
          <div>
            <strong className="block text-white">Zero Server PDF Storage</strong>
            <span>Instant A4 PDF quotes created in browser</span>
          </div>
          <div>
            <strong className="block text-white">Company Google Drive</strong>
            <span>Your client records &amp; Excel exports stay yours</span>
          </div>
          <div>
            <strong className="block text-white">Chrome &amp; Installable App</strong>
            <span>Easy mobile &amp; desktop workflow</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year} Super Tourist Place &mdash; Discover More. Travel Better. Powered by Super
            Travel Agency CRM (Founder: Tafazzul Aman).
          </p>
          <p>1-Month Full-Access Trial &middot; &#8377;2,000/mo or &#8377;6,000/yr Only</p>
        </div>
      </div>
    </footer>
  );
};
