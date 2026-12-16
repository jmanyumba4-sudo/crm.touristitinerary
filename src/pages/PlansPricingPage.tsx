import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, CreditCard, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCrmPath } from '../lib/agencySlug';

export const PlansPricingPage: React.FC = () => {
  const { user } = useAuth();
  const { crmPath } = useCrmPath();
  if (!user) return null;

  const agencyParam = encodeURIComponent(user.company_name || 'My Travel Agency');
  const mailMonthly = `mailto:supertouristplace@gmail.com?subject=${encodeURIComponent(
    `CRM Monthly Plan Activation (Rs. 2,000/mo) - ${user.company_name}`
  )}&body=${encodeURIComponent(
    `Hello Tafazzul Aman,\n\nWe want to activate the Monthly Plan (Rs. 2,000/month) for our agency:\nCompany Name: ${user.company_name}\nAccount Email: ${user.email}\n\nPlease share activation details.`
  )}`;
  const mailYearly = `mailto:supertouristplace@gmail.com?subject=${encodeURIComponent(
    `CRM Yearly Plan Activation (Rs. 6,000/yr) - ${user.company_name}`
  )}&body=${encodeURIComponent(
    `Hello Tafazzul Aman,\n\nWe want to activate the Yearly Plan (Rs. 6,000/year Only) for our agency:\nCompany Name: ${user.company_name}\nAccount Email: ${user.email}\n\nPlease share activation details.`
  )}`;

  const gmailMonthly = `https://mail.google.com/mail/?view=cm&fs=1&to=supertouristplace%40gmail.com&su=${encodeURIComponent(
    `CRM Monthly Plan (Rs. 2,000/mo) - ${agencyParam}`
  )}`;
  const gmailYearly = `https://mail.google.com/mail/?view=cm&fs=1&to=supertouristplace%40gmail.com&su=${encodeURIComponent(
    `CRM Yearly Plan (Rs. 6,000/yr) - ${agencyParam}`
  )}`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-teal-700" />
            CRM Plans &amp; Subscription Pricing
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Transparent pricing for <strong>Super Travel Agency CRM</strong> — start with your 1-Month Free Trial (Full Access) and upgrade anytime.
          </p>
        </div>
        <Link
          to={crmPath('pricing')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Calculator className="w-4 h-4 text-teal-700" />
          Open Tour Package Pricing Engine
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1-Month Free Trial */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
              <Sparkles className="w-3.5 h-3.5" /> Active On Signup
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">1-Month Free Trial</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              ₹0 <span className="text-sm font-medium text-slate-500">/ 30 days</span>
            </p>
            <p className="mt-2 text-xs text-slate-500">Full access to every CRM module with zero restrictions.</p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
              {[
                'Unlimited inquiries & A4 PDF quotations',
                'Custom agency logo & colors on every PDF',
                'Automatic hotel, vehicle & permit pricing',
                'Google Drive folder link + Excel (.xlsx) export',
                '100% India destinations database included',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-center text-xs font-bold text-teal-800">
            Currently Active / Available
          </div>
        </div>

        {/* Monthly Plan */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Flexible Monthly
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Monthly Plan</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              ₹2,000 <span className="text-sm font-medium text-slate-500">/ month</span>
            </p>
            <p className="mt-2 text-xs text-slate-500">Pay month-to-month with full CRM + staff account access.</p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
              {[
                'Everything inside 1-Month Free Trial',
                'Staff accounts & permission controls',
                'Day-wise customizable itinerary builder',
                'Dedicated Google Drive workspace + Excel export',
                'Direct support via supertouristplace@gmail.com',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 space-y-2">
            <a
              href={mailMonthly}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Mail className="w-4 h-4" /> Activate Monthly Plan
            </a>
            <a
              href={gmailMonthly}
              target="_blank"
              rel="noreferrer"
              className="block w-full text-center rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Request via Gmail Web
            </a>
          </div>
        </div>

        {/* Yearly Plan */}
        <div className="rounded-2xl border-2 border-teal-600 bg-gradient-to-b from-teal-950 to-slate-900 p-6 text-white shadow-lg flex flex-col justify-between">
          <div>
            <span className="inline-block rounded-full bg-teal-500/20 border border-teal-400/40 px-3 py-1 text-xs font-bold text-teal-300">
              Best Value &bull; Save ₹18,000/yr
            </span>
            <h2 className="mt-4 text-lg font-bold text-white">Yearly Plan</h2>
            <p className="mt-2 text-3xl font-extrabold text-white">
              ₹6,000 <span className="text-sm font-medium text-teal-200">/ year ONLY</span>
            </p>
            <p className="mt-2 text-xs text-slate-300">Full 12 months CRM access at ₹500/month effective rate.</p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
              {[
                'Full 12 months unlimited quotes & leads',
                'Multi-staff logins & role permissions',
                'All India destination updates throughout the year',
                'Zero extra hosting or per-PDF fees',
                'Priority onboarding & WhatsApp/email setup help',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 space-y-2">
            <a
              href={mailYearly}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-teal-400"
            >
              <Mail className="w-4 h-4" /> Activate Yearly Plan (₹6,000)
            </a>
            <a
              href={gmailYearly}
              target="_blank"
              rel="noreferrer"
              className="block w-full text-center rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-slate-800"
            >
              Request via Gmail Web
            </a>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-900">Need Plan Activation or Billing Help?</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Email us directly at{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-bold text-teal-700 underline">
              supertouristplace@gmail.com
            </a>{' '}
            with your company name and chosen plan.
          </p>
        </div>
        <a
          href="mailto:supertouristplace@gmail.com"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 shrink-0"
        >
          <Mail className="w-4 h-4" /> supertouristplace@gmail.com
        </a>
      </div>
    </div>
  );
};
