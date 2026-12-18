import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { CrmActionLink } from '../landing/CrmActionLink';
import { setPageSeoMeta } from '../landing/seoMeta';

const PRICING_FAQS = [
  {
    q: 'Is the 30-day free trial really ₹0 with full features?',
    a: 'Yes. Every new Indian travel agency receives 30 full days of access to leads, itineraries, 24+ branded PDF templates, WhatsApp dispatch, GST invoices, and staff logins for ₹0.',
  },
  {
    q: 'Do you auto-charge my card after 30 days?',
    a: 'No. We do not collect credit card details during free trial signup. You choose Monthly (₹2,000/month) or Yearly (₹6,000/year) only when you decide to continue.',
  },
  {
    q: 'What is included in Monthly vs Yearly plans?',
    a: 'Both plans include the exact same full CRM feature set: unlimited quotations, 24+ PDF designs, 124+ Indian circuits, Google Drive client sync, ERP accounts, and GST billing.',
  },
  {
    q: 'How do I activate my Monthly or Yearly plan?',
    a: 'Click Activate Plan on the Contact page or email supportitinerary@gmail.com with your registered agency email and chosen plan.',
  },
];

export const PublicPricingPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Pricing — Free India Travel CRM | touristitinerary',
      description:
        'Start a 30-day ₹0 free trial on touristitinerary Travel Agency CRM, then ₹2,000/month or ₹6,000/year. No card needed, full PDF & GST tools.',
      keywords:
        'touristitinerary pricing, free India travel agency CRM, ₹2000 monthly CRM, ₹6000 yearly travel CRM, tour operator software price',
    });

    const existing = document.getElementById('pricing-page-jsonld');
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'pricing-page-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: 'touristitinerary Free India Travel Agency CRM',
          description:
            'Travel agency CRM with itinerary builder, branded PDF quotes, WhatsApp integration, and GST billing.',
          brand: { '@type': 'Brand', name: 'touristitinerary' },
          offers: [
            { '@type': 'Offer', name: '30-Day Free Trial', price: '0', priceCurrency: 'INR' },
            { '@type': 'Offer', name: 'Monthly Plan', price: '2000', priceCurrency: 'INR' },
            { '@type': 'Offer', name: 'Yearly Plan', price: '6000', priceCurrency: 'INR' },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: PRICING_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('pricing-page-jsonld')?.remove();
    };
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main>
        {/* Hero Header */}
        <section className="mx-auto max-w-[1200px] px-5 pb-12 pt-12 text-center sm:px-8 sm:pt-16">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#D9D2C5] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#0B6B6A]">
            <ShieldCheck className="h-4 w-4" />
            Transparent Travel CRM Pricing · No Hidden Fees
          </div>
          <h1 className="font-display mx-auto mt-5 max-w-[780px] text-[32px] font-bold leading-[1.1] sm:text-[46px]">
            Simple Pricing for Indian Travel Agencies
          </h1>
          <p className="mx-auto mt-4 max-w-[640px] text-[17px] leading-[1.6] text-[#3C5256] sm:text-[18px]">
            Start free for 30 days with full access to touristitinerary CRM. Upgrade to Monthly or
            Yearly only when your agency sees the value.
          </p>
        </section>

        {/* 3 Plan Cards */}
        <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Free Trial */}
            <div className="flex flex-col rounded-[20px] border border-[#E6DFD2] bg-white p-7 shadow-2xs">
              <div className="text-[13px] font-bold uppercase tracking-wider text-[#0B6B6A]">
                Start Free
              </div>
              <h2 className="font-display mt-2 text-[24px] font-bold">30-Day Free Trial</h2>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-bold text-[#10282B]">₹0</span>
                <span className="text-[15px] text-[#3C5256]">for 30 days</span>
              </div>
              <p className="mt-3 text-[15px] leading-[1.55] text-[#3C5256]">
                Full access to build itineraries, hotel &amp; cab quotes, WhatsApp sharing, and PDFs.
              </p>
              <ul className="mt-6 space-y-3 text-[15px] text-[#10282B]">
                {[
                  'All 124+ India destinations & sightseeing',
                  '24+ branded A4 PDF quotation layouts',
                  'Unlimited leads, quotes & GST invoices',
                  'Company Google Drive data sync',
                  'Zero credit card required to register',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#0B6B6A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <CrmActionLink
                to="/login?tab=register"
                className="mt-8 block rounded-[12px] border-2 border-[#0B6B6A] bg-white py-3.5 text-center text-[15px] font-bold text-[#0B6B6A] no-underline transition hover:bg-[#E3EFEE]"
              >
                Start Free Trial
              </CrmActionLink>
            </div>

            {/* Yearly Recommended */}
            <div className="relative flex flex-col rounded-[20px] border-2 border-[#0B6B6A] bg-[#10282B] p-7 text-white shadow-[0_20px_50px_-15px_rgba(16,40,43,0.4)]">
              <span className="absolute -top-3.5 right-6 rounded-full bg-[#F2A33A] px-3.5 py-1 text-[12px] font-bold text-[#10282B]">
                Most Popular · Save 75%
              </span>
              <div className="text-[13px] font-bold uppercase tracking-wider text-[#F2A33A]">
                Best Value for Agencies
              </div>
              <h2 className="font-display mt-2 text-[24px] font-bold">Yearly Plan</h2>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-bold text-white">₹6,000</span>
                <span className="text-[15px] text-[#C9DADB]">/ year (just ₹500/mo)</span>
              </div>
              <p className="mt-3 text-[15px] leading-[1.55] text-[#C9DADB]">
                Lock in a full year of unlimited CRM quoting, ERP accounts, and staff logins.
              </p>
              <ul className="mt-6 space-y-3 text-[15px] text-[#E6F0F0]">
                {[
                  'Everything in 30-Day Free Trial',
                  'Multi-staff accounts & role permissions',
                  'Hotel & Driver dispatch date slips',
                  'Revenue analytics & staff incentive slips',
                  'Priority WhatsApp & email onboarding help',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#F2A33A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/contact"
                className="mt-8 block rounded-[12px] bg-[#F2A33A] py-3.5 text-center text-[15px] font-bold text-[#10282B] no-underline transition hover:bg-[#f5b052]"
              >
                Activate Yearly Plan
              </Link>
            </div>

            {/* Monthly */}
            <div className="flex flex-col rounded-[20px] border border-[#E6DFD2] bg-white p-7 shadow-2xs">
              <div className="text-[13px] font-bold uppercase tracking-wider text-[#0B6B6A]">
                Flexible Billing
              </div>
              <h2 className="font-display mt-2 text-[24px] font-bold">Monthly Plan</h2>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-bold text-[#10282B]">₹2,000</span>
                <span className="text-[15px] text-[#3C5256]">/ month</span>
              </div>
              <p className="mt-3 text-[15px] leading-[1.55] text-[#3C5256]">
                Pay month-to-month with full agency features and zero long-term lock-in.
              </p>
              <ul className="mt-6 space-y-3 text-[15px] text-[#10282B]">
                {[
                  'Full Lead Tracker & Duplicate Guard',
                  'Automatic & Manual Itinerary Builder',
                  'Custom agency branding & letterhead PDFs',
                  'CGST / SGST / IGST Tax Invoicing',
                  'Excel (.xlsx) & CSV data exports anytime',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#0B6B6A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/contact"
                className="mt-8 block rounded-[12px] bg-[#0B6B6A] py-3.5 text-center text-[15px] font-bold text-white no-underline transition hover:bg-[#08504F]"
              >
                Activate Monthly Plan
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing FAQs */}
        <section className="mx-auto max-w-[860px] px-5 pb-20 sm:px-8">
          <h2 className="font-display mb-5 text-[28px] font-bold sm:text-[34px]">
            Pricing Questions
          </h2>
          {PRICING_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="border-t border-[#D9D2C5] py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  aria-expanded={open}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                >
                  <h3 className="font-display text-[18px] font-bold text-[#10282B]">{item.q}</h3>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#0B6B6A] transition ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && <p className="mt-2 text-[16px] leading-[1.6] text-[#3C5256]">{item.a}</p>}
              </div>
            );
          })}
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
