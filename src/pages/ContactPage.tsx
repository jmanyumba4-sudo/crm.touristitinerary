import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Copy, ExternalLink, Mail, Send, ShieldCheck } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

const CONTACT_EMAIL = 'supertouristplace@gmail.com';

type PlanChoice = 'yearly' | 'monthly' | 'trial';

const PLAN_DETAILS: Record<PlanChoice, { label: string; priceLabel: string; summary: string }> = {
  monthly: {
    label: 'Monthly Plan — ₹2,000 / month',
    priceLabel: '₹2,000 / month',
    summary: 'Full CRM access with flexible monthly subscription',
  },
  yearly: {
    label: 'Yearly Plan — ₹6,000 / year Only (Best Value)',
    priceLabel: '₹6,000 / year Only',
    summary: 'Full 12 months CRM access + priority onboarding (Save ₹18,000/yr)',
  },
  trial: {
    label: '1-Month Free Trial / General CRM Inquiry',
    priceLabel: '₹0 / 1 Month (30 Days Full Access)',
    summary: 'Start 30-day free trial or ask onboarding questions',
  },
};

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialPlanParam = searchParams.get('plan');
  const initialPlan: PlanChoice =
    initialPlanParam === 'monthly'
      ? 'monthly'
      : initialPlanParam === 'yearly'
        ? 'yearly'
        : 'yearly';

  const [selectedPlan, setSelectedPlan] = useState<PlanChoice>(initialPlan);
  const [agencyName, setAgencyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialPlanParam === 'monthly' || initialPlanParam === 'yearly' || initialPlanParam === 'trial') {
      setSelectedPlan(initialPlanParam);
    }
  }, [initialPlanParam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Contact Us & Plan Activation | Super Tourist Place — supertouristplace@gmail.com',
      description:
        'Contact Super Tourist Place & Super Travel Agency CRM at supertouristplace@gmail.com to activate your Monthly Plan (₹2,000/mo), Yearly Plan (₹6,000/yr), or get support.',
      keywords:
        'contact Super Tourist Place, supertouristplace@gmail.com, activate Super Travel Agency CRM plan, travel CRM India support',
    });
  }, []);

  const planMeta = PLAN_DETAILS[selectedPlan];

  const buildEmailData = () => {
    const subject = `Plan Request: ${planMeta.label} — ${agencyName.trim() || 'Indian Travel Agency'}`;
    const bodyLines = [
      'Hello Super Tourist Place Team (Tafazzul Aman),',
      '',
      `I would like to request / activate the following CRM plan:`,
      `Selected Plan: ${planMeta.label}`,
      '',
      `Agency / Company Name: ${agencyName.trim() || '[Please enter your agency name]'}`,
      `Your Full Name: ${fullName.trim() || '[Please enter your name]'}`,
      `Mobile / WhatsApp Number: ${phone.trim() || '[Please enter WhatsApp number]'}`,
      `City / State: ${city.trim() || '[Please enter your city]'}`,
      notes.trim() ? `Notes / Questions: ${notes.trim()}` : '',
      '',
      'Please share activation / next steps.',
      'Thank you!',
    ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

    const body = bodyLines.join('\n');
    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    return { subject, body, mailtoHref, gmailHref };
  };

  const handleMailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { mailtoHref } = buildEmailData();
    window.location.href = mailtoHref;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const emailLinks = buildEmailData();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LandingHeader />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 py-14 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
              <Mail className="h-3.5 w-3.5" />
              Official Contact &amp; Paid Plan Activation
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Contact Super Tourist Place &amp; Activate Your CRM Plan
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Want to activate our <strong>Monthly Plan (&#8377;2,000/mo)</strong> or{' '}
              <strong>Yearly Plan (&#8377;6,000/yr)</strong>, or need onboarding help? Select your
              plan below and send a pre-filled email directly to{' '}
              <a
                href={emailLinks.mailtoHref}
                className="font-bold text-teal-300 underline hover:text-teal-200"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Plan Request Mail Form */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <h2 className="text-xl font-extrabold text-slate-900">
                Select Your Plan &amp; Send Activation Email
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your selected plan and agency details will automatically pre-fill an email to{' '}
                <strong>{CONTACT_EMAIL}</strong>.
              </p>

              <form onSubmit={handleMailSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Choose Which Plan You Want
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {(['monthly', 'yearly', 'trial'] as PlanChoice[]).map((key) => {
                      const active = selectedPlan === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedPlan(key)}
                          className={`rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
                              : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-xs font-extrabold text-slate-900">
                            {key === 'monthly'
                              ? 'Monthly Plan'
                              : key === 'yearly'
                                ? 'Yearly Plan (Best)'
                                : '1-Month Free Trial'}
                          </p>
                          <p className="mt-0.5 text-[11px] font-bold text-teal-700">
                            {PLAN_DETAILS[key].priceLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Agency / Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="e.g. Himalayan Horizon Holidays"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      City &amp; State
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Gangtok, Sikkim"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Additional Message (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention number of staff users or questions..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-teal-800"
                  >
                    <Send className="h-4 w-4" />
                    Open Email App &amp; Send Plan Request
                  </button>
                  <a
                    href={emailLinks.gmailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-5 py-3 text-xs font-bold text-teal-900 hover:bg-teal-100"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Send via Gmail Web
                  </a>
                </div>
              </form>
            </div>

            {/* Right: Direct Email Details & Selected Plan Summary */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-6 text-white shadow-md sm:p-8">
                <span className="inline-block rounded-full bg-teal-500/20 px-3 py-1 text-[11px] font-bold text-teal-200">
                  Direct Contact Details
                </span>
                <h2 className="mt-3 text-xl font-extrabold">Official Support &amp; Sales Email</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Email us directly for Monthly (&#8377;2,000/mo) or Yearly (&#8377;6,000/yr) plan
                  activation, OTP help, or agency onboarding support:
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="truncate text-sm font-bold text-teal-300 hover:underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
                  >
                    {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-teal-300" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs">
                  <p className="font-bold text-teal-200">Currently Selected Plan:</p>
                  <p className="mt-1 text-sm font-extrabold text-white">{planMeta.label}</p>
                  <p className="mt-1 text-slate-300">{planMeta.summary}</p>
                </div>

                <p className="mt-5 text-[11px] text-slate-400">
                  Founder: <strong className="text-white">Tafazzul Aman</strong> &middot; Super
                  Tourist Place &amp; Super Travel Agency CRM
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  Want to Start Free for 1 Month First?
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Every new travel company gets a <strong>1-Month Free Trial (Full Access)</strong>{' '}
                  via OTP verification before choosing Monthly or Yearly billing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to="/supertravelagency/login?tab=register"
                    className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    Start 1-Month Free Trial &rarr;
                  </Link>
                  <Link
                    to="/terms-and-conditions"
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Terms
                  </Link>
                  <Link
                    to="/privacy-policy"
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Privacy
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
