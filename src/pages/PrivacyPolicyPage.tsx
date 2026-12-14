import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LandingHeader } from '../landing/LandingHeader';
import { LandingFooter } from '../landing/LandingFooter';
import { setPageSeoMeta } from '../landing/seoMeta';

export const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPageSeoMeta({
      title: 'Privacy Policy — Super Travel CRM',
      description:
        'Your customer list is your business. This page explains in simple words what Super Travel Agency CRM collects and how we protect it.',
      keywords:
        'Super Travel CRM privacy policy, Super Tourist Place privacy, travel CRM Google Drive security',
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F3] text-[#10282B]">
      <LandingHeader />

      <main className="mx-auto flex max-w-[860px] flex-col gap-7 px-5 pb-20 pt-10 sm:px-8">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-[38px] font-bold leading-[1.1] sm:text-[48px]">
            Privacy Policy
          </h1>
          <p className="text-[15px] text-[#3C5256]">Last updated: December 2026</p>
          <p className="text-[18px] leading-[1.6] text-[#3C5256]">
            Your customer list is your business. This page explains in simple words what we collect
            and how we protect it.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">1. Who we are</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Super Travel Agency CRM (“we”, “us”), part of Super Tourist Place (founded by Tafazzul
            Aman), is a software service for travel agencies in India. This policy explains what
            information we collect, why we collect it and how we protect it.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">2. What we collect</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We collect only what we need to run your account:
          </p>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>
              Account details: agency name, city, destinations you sell, email address and mobile
              number.
            </li>
            <li>Verification data: one-time passwords (OTP) sent to your email and mobile.</li>
            <li>
              Plan and payment details, such as the plan you choose and invoice records processed
              with your activation request.
            </li>
            <li>
              Basic usage data, such as when you log in and which features you use.
            </li>
          </ul>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Your client records and Excel exports can be linked directly to your own Google Drive
            workspace so you stay in control.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">3. How we use your information</h2>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>Create and verify your account.</li>
            <li>Run the CRM, create PDF quotes and send confirmations you ask for.</li>
            <li>Send service messages, such as trial reminders and billing notices.</li>
            <li>Improve the product and fix problems.</li>
          </ul>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We do not sell your personal data.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">4. Where your data is stored</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Your client records stay in the Google Drive you connect and can be exported anytime.
            PDF quotes are created in your browser and are not stored on our servers. Our servers
            keep your verified agency profile and workspace settings securely.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">5. Who we share it with</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We share data only with service providers that help us run the service, such as email,
            SMS or hosting providers, and only as needed. We may also share data if the law
            requires it.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">6. How we keep it safe</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We verify accounts with OTP and approve each agency before the workspace opens.
            Passwords are salted and hashed with PBKDF2-SHA256, and sessions use secure HTTP-only
            cookies. No system is perfectly secure, so please use a strong password and keep your
            login private.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">7. Your choices</h2>
          <ul className="list-disc pl-[22px] text-[17px] leading-[1.7] text-[#3C5256]">
            <li>Ask us to correct or delete your account information.</li>
            <li>Export your data to Excel or CSV at any time.</li>
            <li>Stop receiving marketing messages by telling us.</li>
          </ul>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            To make a request, write to{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-semibold underline">
              supertouristplace@gmail.com
            </a>
            .
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">8. Cookies</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            We use essential session cookies and browser storage to keep you logged in and remember
            your workspace settings.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">9. Children</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Our service is for businesses. It is not meant for people under 18.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">10. Changes to this policy</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            If we change this policy, we will update the date at the top and tell you about
            important changes.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D9D2C5] pt-5">
          <h2 className="font-display text-[24px] font-bold">11. Contact us</h2>
          <p className="text-[17px] leading-[1.7] text-[#3C5256]">
            Email:{' '}
            <a href="mailto:supertouristplace@gmail.com" className="font-semibold underline">
              supertouristplace@gmail.com
            </a>
            . You can also reach us via our{' '}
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
