import React from 'react';
import { Link } from 'react-router-dom';
import { FEATURE_NAV_ITEMS } from './landingNavigation';
import { SuperTravelLogo } from './logo';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-[#10282B] px-6 pb-7 pt-14 text-white sm:px-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-9">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.45fr_1.25fr_0.75fr_0.75fr_0.95fr_1.35fr] lg:gap-6">
          <div className="flex flex-col items-start gap-3">
            <SuperTravelLogo height={40} variant="dark" />
            <p className="max-w-[260px] text-[14px] leading-[1.6] text-[#C9DADB]">
              touristitinerary.vercel.app — India Travel Agency CRM. Build itineraries, send branded
              quotes and track your business in one place.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[15px] font-semibold text-white">Features</div>
            {FEATURE_NAV_ITEMS.map((item) => (
              <Link
                key={item.slug}
                to={item.to}
                className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
              >
                {item.title}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[15px] font-semibold text-white">Product</div>
            <Link
              to="/how-it-works"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              How it works
            </Link>
            <Link
              to="/#pricing"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Pricing
            </Link>
            <Link
              to="/#faq"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              FAQ
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[15px] font-semibold text-white">Company</div>
            <Link
              to="/founder"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Founder
            </Link>
            <Link
              to="/contact"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Contact
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[15px] font-semibold text-white">Legal</div>
            <Link
              to="/terms-and-conditions"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Terms and Conditions
            </Link>
            <Link
              to="/privacy-policy"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions#refunds"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Refund policy
            </Link>
          </div>

          <div id="contact" className="flex flex-col gap-2">
            <div className="text-[15px] font-semibold text-white">Contact</div>
            <a
              href="mailto:supportitinerary@gmail.com"
              className="whitespace-nowrap text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              supportitinerary@gmail.com
            </a>
            <Link
              to="/contact"
              className="text-[14px] text-[#C9DADB] no-underline hover:text-white"
            >
              Plan Activation &amp; Support
            </Link>
            <span className="text-[14px] text-[#C9DADB]">
              touristitinerary.vercel.app &middot; India
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3B6064] pt-5 text-[14px] text-[#C9DADB]">
          <span>&copy; 2026 touristitinerary.vercel.app &mdash; Tourist Itinerary CRM. All rights reserved.</span>
          <span>Founder: Tafazzul Aman</span>
        </div>
      </div>
    </footer>
  );
};
