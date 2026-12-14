export type FeatureSlug =
  | 'lead-tracker'
  | 'itinerary-builder'
  | 'pricing-engine'
  | 'pdf-quotes'
  | 'revenue-gst'
  | 'confirmations'
  | 'destinations'
  | 'branding-staff';

export interface FeatureNavItem {
  slug: FeatureSlug;
  title: string;
  to: string;
  shortDesc: string;
  bullets: string[];
}

export const FEATURE_NAV_ITEMS: FeatureNavItem[] = [
  {
    slug: 'lead-tracker',
    title: 'Lead tracker',
    to: '/features/lead-tracker',
    shortDesc: 'Keep every inquiry in one list, so no customer is forgotten.',
    bullets: [
      'Duplicate mobile number alert',
      'Status for every lead, such as new, quoted or booked',
      'Follow-up reminders',
    ],
  },
  {
    slug: 'itinerary-builder',
    title: 'Itinerary builder',
    to: '/features/itinerary-builder',
    shortDesc: 'Build a trip once and use it again and again.',
    bullets: [
      'Save day-wise plans for popular routes',
      'Edit any plan for a new customer',
      'Ready to share as a PDF',
    ],
  },
  {
    slug: 'pricing-engine',
    title: 'Auto pricing engine',
    to: '/features/pricing-engine',
    shortDesc: 'Stop adding numbers by hand.',
    bullets: [
      'Your own hotel and cab rates',
      'Markup and discount controls',
      'Total price calculated for you',
    ],
  },
  {
    slug: 'pdf-quotes',
    title: '24+ branded PDF templates',
    to: '/features/pdf-quotes',
    shortDesc: 'Your quote looks like it came from a big company.',
    bullets: [
      'Your logo on every page',
      'Clean A4 layouts to choose from',
      'Share on WhatsApp in one tap',
    ],
  },
  {
    slug: 'revenue-gst',
    title: 'Revenue, incentives and GST',
    to: '/features/revenue-gst',
    shortDesc: 'Know how your business is doing.',
    bullets: [
      'Monthly and yearly revenue',
      'Staff incentive slips you can share',
      'CGST, SGST and IGST invoices',
    ],
  },
  {
    slug: 'confirmations',
    title: 'Hotel and driver confirmations',
    to: '/features/confirmations',
    shortDesc: 'Everyone gets the same plan.',
    bullets: [
      'Dated confirmation for the hotel',
      'Dated confirmation for the driver',
      'Fewer calls and fewer mistakes',
    ],
  },
  {
    slug: 'destinations',
    title: 'Destination database',
    to: '/features/destinations',
    shortDesc: 'Keep your destinations, hotels and sightseeing together.',
    bullets: [
      'Add any place in India',
      'Edit details when rates change',
      'Reuse them in every itinerary',
    ],
  },
  {
    slug: 'branding-staff',
    title: 'Agency branding and staff',
    to: '/features/branding-staff',
    shortDesc: 'Run the CRM as a team.',
    bullets: [
      'Your logo and agency details',
      'Staff permissions',
      'Export your data to Excel',
    ],
  },
];
