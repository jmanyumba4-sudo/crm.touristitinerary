import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

export const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Privacy Policy | Super Tourist Place & Super Travel Agency CRM',
      description:
        'Privacy Policy for Super Tourist Place and Super Travel Agency CRM (Founder: Tafazzul Aman). Learn how company listings stay protected, why PDFs never save on servers, and how client data stays in your Google Drive.',
      keywords:
        'Super Tourist Place privacy policy, Super Travel Agency CRM privacy, travel agency CRM data security India, Google Drive client privacy',
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Last Updated: December 2026 &middot; Super Tourist Place
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Your trust and data ownership matter most. This Privacy Policy explains how{' '}
              <strong>Super Tourist Place</strong> and <strong>Super Travel Agency CRM</strong>{' '}
              (founded by <strong>Tafazzul Aman</strong>) collect, protect, and restrict information.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div>
              <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                When an Indian travel business registers for a 1-Month Free Trial or paid CRM
                subscription, we collect only the verified business details necessary to operate and
                approve your listing:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                <li>Travel agency / company name, owner name, city/state, and focus destinations.</li>
                <li>Official business email address and mobile/WhatsApp number for OTP verification.</li>
                <li>Optional company Google Drive folder URL linked by your agency.</li>
                <li>Uploaded agency logo, contact footer, and brand preferences stored for your PDF headers.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                2. Client Leads, Google Drive Ownership &amp; Zero PDF Storage
              </h2>
              <div className="mt-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-sm leading-relaxed text-slate-700">
                <p className="flex items-center gap-2 font-bold text-teal-900">
                  <Lock className="h-4 w-4 text-teal-700" />
                  Strict Client Privacy &amp; No Server PDF Retention
                </p>
                <p className="mt-1.5">
                  Generated A4 quotation PDFs are rendered directly inside your browser and are{' '}
                  <strong>never permanently stored</strong> on our servers, Cloudflare D1, R2, or
                  external drives. External registered companies maintain client inquiry ownership
                  inside their own connected Google Drive workspace and downloadable Excel
                  (<code>.xlsx</code>) / CSV files.
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                3. Security, Passwords &amp; Cookies
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Passwords are never stored in plaintext — all passwords are salted and hashed cleanly
                using PBKDF2-SHA256 before persistence. Authenticated CRM sessions rely on secure
                HTTP-only cookies (<code>ta_session</code>), CSRF checks, and login rate limiting to
                prevent unauthorized access.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                4. No Data Selling or Unrelated Third-Party Sharing
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                We do not sell, rent, or trade registered agency profiles, mobile numbers, emails,
                or quotation records to third-party marketing brokers or competing travel agencies.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">5. Account Updates &amp; Contact</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Registered agency owners can update their company details, branding settings, or
                request account deactivation anytime by emailing us directly at{' '}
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
                  Contact Us Page
                </Link>
                <Link
                  to="/terms-and-conditions"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Read Terms &amp; Conditions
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
