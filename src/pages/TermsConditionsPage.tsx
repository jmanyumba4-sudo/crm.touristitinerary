import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileCheck2, Mail } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

export const TermsConditionsPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Terms & Conditions | Super Tourist Place & Super Travel Agency CRM',
      description:
        'Terms & Conditions for using Super Tourist Place and Super Travel Agency CRM — covering the 1-Month Free Trial (Full Access), Monthly ₹2,000 and Yearly ₹6,000 subscription plans, OTP verification, and fair usage.',
      keywords:
        'Super Tourist Place terms and conditions, Super Travel Agency CRM terms, ₹2000 monthly ₹6000 yearly CRM plan terms, travel CRM India',
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
              <FileCheck2 className="h-3.5 w-3.5" />
              Effective: December 2026 &middot; Super Travel Agency CRM
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Clear rules governing access to <strong>Super Tourist Place</strong> and{' '}
              <strong>Super Travel Agency CRM</strong> (Founder: <strong>Tafazzul Aman</strong>).
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div>
              <h2 className="text-xl font-bold text-slate-900">1. Eligibility &amp; Business Verification</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Super Travel Agency CRM is intended for genuine Indian travel agencies, tour
                operators, and destination management teams. New businesses must verify both email
                and mobile OTP codes and pass platform admin approval before accessing the full CRM
                workspace.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                2. 1-Month Free Trial &amp; Paid Subscription Plans
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong>1-Month Free Trial (&#8377;0):</strong> Eligible new agencies receive 30
                  days of full CRM access to test pricing, itinerary generation, logo PDF branding,
                  and Excel/Google Drive exports.
                </li>
                <li>
                  <strong>Monthly Plan (&#8377;2,000 / month):</strong> Full CRM access billed on a
                  monthly basis once selected after your trial.
                </li>
                <li>
                  <strong>Yearly Plan (&#8377;6,000 / year only):</strong> Full 12-month CRM access
                  with priority agency onboarding support.
                </li>
                <li>
                  <strong>Plan Activation via Email:</strong> When selecting a paid Monthly or Yearly
                  plan, agencies submit their plan selection to{' '}
                  <a
                    href="mailto:supertouristplace@gmail.com"
                    className="font-bold text-teal-700 underline"
                  >
                    supertouristplace@gmail.com
                  </a>{' '}
                  for activation and billing confirmation.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                3. Rates, Permits &amp; Travel Advisory Responsibility
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Package totals, hotel tariffs, vehicle prices, sightseeing fees, and day-wise
                itineraries generated inside the CRM use values configured by your agency admin. Each
                travel agency is solely responsible for verifying seasonal road/weather conditions,
                permit rules (e.g., Nathula, North Sikkim, Ladakh, Andaman), and final booking
                commitments with its clients.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                4. Acceptable Use &amp; Account Termination
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Attempting unauthorized access, automated scraping, spam registrations, or abusive
                API traffic may result in immediate account suspension. Agency admins are responsible
                for managing staff credentials and permissions created under their company workspace.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">5. Support &amp; Inquiries</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                For billing, plan upgrades, or legal inquiries, contact{' '}
                <a
                  href="mailto:supertouristplace@gmail.com"
                  className="font-bold text-teal-700 underline hover:text-teal-800"
                >
                  supertouristplace@gmail.com
                </a>
                .
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Mail className="h-4 w-4" />
                  Activate a Plan / Contact Us
                </Link>
                <Link
                  to="/privacy-policy"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Read Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
