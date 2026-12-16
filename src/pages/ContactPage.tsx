import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Copy, ExternalLink, Mail, Send, ShieldCheck } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { CrmActionLink } from '../landing/CrmActionLink';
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
      : initialPlanParam === 'trial'
        ? 'trial'
        : 'yearly';

  const [selectedPlan, setSelectedPlan] = useState<PlanChoice>(initialPlan);
  const [agencyName, setAgencyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (
      initialPlanParam === 'monthly' ||
      initialPlanParam === 'yearly' ||
      initialPlanParam === 'trial'
    ) {
      setSelectedPlan(initialPlanParam);
    }
  }, [initialPlanParam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Contact Us & Plan Activation — Super Travel CRM',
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
      'I would like to request / activate the following CRM plan:',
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
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Header */}
        <section className="mx-auto max-w-[1200px] px-5 pb-10 pt-10 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D9D2C5] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#0B6B6A]">
            <Mail className="h-3.5 w-3.5" />
            Official Contact &amp; Plan Activation
          </div>
          <h1 className="font-display mt-4 max-w-[820px] text-[36px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[48px]">
            Contact Super Tourist Place &amp; Activate Your CRM Plan
          </h1>
          <p className="mt-3 max-w-[680px] text-[18px] leading-[1.6] text-[#3C5256]">
            Want to activate our <strong>Monthly Plan (₹2,000/mo)</strong> or{' '}
            <strong>Yearly Plan (₹6,000/yr)</strong>, or need onboarding help? Select your plan
            below and send a pre-filled email directly to{' '}
            <a
              href={emailLinks.mailtoHref}
              className="font-semibold text-[#0B6B6A] underline hover:text-[#08504F]"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        {/* Main Grid */}
        <section className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Form */}
            <div className="rounded-[20px] border border-[#E6DFD2] bg-white p-6 shadow-[0_2px_10px_-4px_rgba(16,40,43,0.05)] sm:p-8 lg:col-span-7">
              <h2 className="font-display text-[22px] font-bold text-[#10282B]">
                Select Your Plan &amp; Send Activation Email
              </h2>
              <p className="mt-1 text-[14px] text-[#3C5256]">
                Your selected plan and agency details will automatically pre-fill an email to{' '}
                <strong>{CONTACT_EMAIL}</strong>.
              </p>

              <form onSubmit={handleMailSubmit} className="mt-6 space-y-5">
                <div>
                  <label className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#3C5256]">
                    Choose Which Plan You Want
                  </label>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(['monthly', 'yearly', 'trial'] as PlanChoice[]).map((key) => {
                      const active = selectedPlan === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedPlan(key)}
                          className={`cursor-pointer rounded-[12px] border p-3.5 text-left transition ${
                            active
                              ? 'border-[#0B6B6A] bg-[#E3EFEE] ring-2 ring-[#0B6B6A]/20'
                              : 'border-[#E6DFD2] bg-[#FBF8F3] hover:border-[#0B6B6A]/50'
                          }`}
                        >
                          <p className="font-display text-[14px] font-bold text-[#10282B]">
                            {key === 'monthly'
                              ? 'Monthly Plan'
                              : key === 'yearly'
                                ? 'Yearly Plan (Best)'
                                : '30-Day Free Trial'}
                          </p>
                          <p className="mt-0.5 text-[12px] font-semibold text-[#0B6B6A]">
                            {PLAN_DETAILS[key].priceLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#10282B]">
                      Agency / Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="e.g. Himalayan Horizon Holidays"
                      className="mt-1.5 w-full rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-3.5 py-2.5 text-[14px] text-[#10282B] focus:border-[#0B6B6A] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#10282B]">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-3.5 py-2.5 text-[14px] text-[#10282B] focus:border-[#0B6B6A] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#10282B]">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="mt-1.5 w-full rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-3.5 py-2.5 text-[14px] text-[#10282B] focus:border-[#0B6B6A] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#10282B]">
                      City &amp; State
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Gangtok, Sikkim"
                      className="mt-1.5 w-full rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-3.5 py-2.5 text-[14px] text-[#10282B] focus:border-[#0B6B6A] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#10282B]">
                    Additional Message (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention number of staff users or questions..."
                    className="mt-1.5 w-full rounded-[10px] border border-[#D9D2C5] bg-[#FBF8F3] px-3.5 py-2.5 text-[14px] text-[#10282B] focus:border-[#0B6B6A] focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] bg-[#0B6B6A] px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#08504F]"
                  >
                    <Send className="h-4 w-4" />
                    Open Email App &amp; Send Request
                  </button>
                  <a
                    href={emailLinks.gmailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#10282B] bg-white px-5 py-3 text-[15px] font-semibold text-[#10282B] no-underline transition hover:bg-[#E3EFEE]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Send via Gmail Web
                  </a>
                </div>
              </form>
            </div>

            {/* Right: Direct Contact Card */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-[20px] bg-[#10282B] p-6 text-white shadow-[0_24px_50px_-18px_rgba(16,40,43,0.4)] sm:p-8">
                <span className="inline-block rounded-full border border-[#F2A33A]/30 bg-[#F2A33A]/15 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.05em] text-[#F2A33A]">
                  Direct Contact Details
                </span>
                <h2 className="font-display mt-3 text-[22px] font-bold">
                  Official Support &amp; Sales Email
                </h2>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#C9DADB]">
                  Email us directly for Monthly (₹2,000/mo) or Yearly (₹6,000/yr) plan activation,
                  OTP help, or agency onboarding support:
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-[12px] border border-white/15 bg-white/5 px-4 py-3">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="truncate text-[15px] font-semibold text-white no-underline hover:underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[8px] bg-[#1E4A4E] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0B6B6A]"
                  >
                    {copied ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#F2A33A]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="mt-5 rounded-[14px] border border-white/10 bg-[#1E4A4E]/70 p-4">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#F2A33A]">
                    Currently Selected Plan
                  </p>
                  <p className="font-display mt-1 text-[17px] font-bold text-white">
                    {planMeta.label}
                  </p>
                  <p className="mt-1 text-[13px] text-[#C9DADB]">{planMeta.summary}</p>
                </div>

                <p className="mt-5 text-[13px] text-[#C9DADB]">
                  Founder: <strong className="text-white">Tafazzul Aman</strong> &middot; Super
                  Tourist Place &amp; Super Travel Agency CRM
                </p>
              </div>

              <div className="rounded-[20px] border border-[#E6DFD2] bg-[#E3EFEE] p-6">
                <h3 className="font-display flex items-center gap-2 text-[18px] font-bold text-[#10282B]">
                  <ShieldCheck className="h-5 w-5 text-[#0B6B6A]" />
                  Want to start free for 30 days first?
                </h3>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-[#3C5256]">
                  Every new travel company gets a <strong>30-day free trial (full access)</strong>{' '}
                  via OTP verification before choosing Monthly or Yearly billing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <CrmActionLink
                    to="/login?tab=register"
                    className="rounded-[10px] bg-[#0B6B6A] px-4 py-2.5 text-[13px] font-semibold text-white no-underline hover:bg-[#08504F] hover:text-white"
                  >
                    Start 30-day free trial →
                  </CrmActionLink>
                  <Link
                    to="/terms-and-conditions"
                    className="rounded-[10px] border border-[#D9D2C5] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#10282B] no-underline hover:bg-[#FBF8F3]"
                  >
                    Terms
                  </Link>
                  <Link
                    to="/privacy-policy"
                    className="rounded-[10px] border border-[#D9D2C5] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#10282B] no-underline hover:bg-[#FBF8F3]"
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
