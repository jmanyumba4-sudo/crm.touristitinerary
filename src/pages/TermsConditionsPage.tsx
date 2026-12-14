import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

export const TermsConditionsPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Terms and Conditions — Super Travel CRM',
      description:
        'Simple terms and conditions for Super Travel Agency CRM covering the 30-day free trial, Monthly (₹2,000) and Yearly (₹6,000) plans, data ownership, and fair usage.',
      keywords:
        'Super Travel CRM terms and conditions, refund policy, ₹2000 monthly ₹6000 yearly CRM plan',
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main className="mx-auto flex max-w-[860px] flex-col gap-7 px-5 pb-20 pt-10 sm:px-8">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-[38px] font-bold leading-[1.1] sm:text-[48px]">
            Terms and Conditions
          </h1>
          <p className="text-[15px] text-[#3C5256]">Last updated: December 2026</p>
          <p className="text-[18px] leading-[1.6] text-[#3C5256]">
            Please read these terms before you use Super Travel Agency CRM. We have kept them as
            simple as we can.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">1. Agreeing to these terms</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            By creating an account or using Super Travel Agency CRM, you agree to these terms. If
            you do not agree, please do not use the service.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">2. What the service is</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Super Travel Agency CRM is a tool for travel agencies to manage leads, build
            itineraries, calculate prices, create PDF quotes, send confirmations and prepare
            invoices. It is software only. We are not a travel agency and we do not sell tours.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">3. Your account</h2>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>You must give true information when you register.</li>
            <li>Your account opens after email and mobile OTP checks and our approval.</li>
            <li>
              You are responsible for everything done through your account and for keeping your
              login private.
            </li>
            <li>Tell us at once if you think someone else has used your account.</li>
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">4. Free trial and plans</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            New accounts get a free trial of 30 days with no charge. After the trial you can choose
            a plan:
          </p>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>Monthly: ₹2,000 per month.</li>
            <li>Yearly: ₹6,000 per year.</li>
          </ul>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Prices are in Indian rupees. We may change prices with notice, and a change does not
            affect a period you have already paid for.
          </p>
        </div>

        <div id="refunds" className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">5. Payments and refunds</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Plans are activated after your 30-day free trial via our{' '}
            <Link to="/contact" className="font-semibold underline">
              Contact &amp; Plan Activation page
            </Link>{' '}
            or by emailing{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-semibold underline">
              supertouristplace@gmail.com
            </a>
            . A paid plan begins once payment is confirmed.
          </p>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            You may cancel future renewals at any time before your next billing period. Because
            every agency receives a full-access 30-day free trial before paying, activated
            subscription periods are non-refundable unless required by applicable law or due to a
            verified billing error.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">
            6. Your data and your responsibility
          </h2>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>You own your data, including your customer records and quotes.</li>
            <li>You must have the right to use the customer information you add.</li>
            <li>
              You are responsible for the prices, itineraries and GST details you send to your
              customers. Please check them before sending.
            </li>
            <li>
              The CRM helps with GST invoices, but you must make sure they are correct for your
              business and follow tax law.
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">7. Rules for using the service</h2>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>Do not use the service for anything illegal or misleading.</li>
            <li>Do not try to break, copy or overload the service.</li>
            <li>Do not share your account with people outside your agency.</li>
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">8. Our rights in the software</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We own the software, design and brand. You get a right to use them while your account is
            active. You may not copy or resell them without our written permission.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">9. Availability and support</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We work to keep the service running, but we cannot promise it will never have errors or
            downtime. Support is available via{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-semibold underline">
              supertouristplace@gmail.com
            </a>{' '}
            or our{' '}
            <Link to="/contact" className="font-semibold underline">
              Contact page
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">10. Limit of our responsibility</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            To the extent the law allows, we are not responsible for lost profit, lost bookings or
            other indirect losses. Our total responsibility for any claim is limited to the amount
            you paid us in the last 3 months.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">11. Ending your account</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            You can stop using the service at any time. We may suspend or close an account that
            breaks these terms. You can export your data to Excel or CSV before closing your
            account.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">12. Changes to these terms</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We may update these terms. If we make important changes, we will tell you. Continuing
            to use the service means you accept the new terms.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">13. Law and disputes</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            These terms follow the laws of India.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">14. Contact us</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Email:{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-semibold underline">
              supertouristplace@gmail.com
            </a>
            . Or visit our{' '}
            <Link to="/contact" className="font-semibold underline">
              Contact page
            </Link>
            .
          </p>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
};
