import type { FeatureSlug } from './landingNavigation';

export interface FeaturePageSpec {
  slug: FeatureSlug;
  pageTitle: string;
  label: string;
  headline: string;
  subheadline: string;
  problem: string;
  fix: string;
  steps: Array<{ title: string; desc: string }>;
  benefits: Array<{ title: string; desc: string }>;
  faqs: Array<{ q: string; a: string }>;
  moreFeatures: FeatureSlug[];
}

export const FEATURE_PAGES: Record<FeatureSlug, FeaturePageSpec> = {
  'lead-tracker': {
    slug: 'lead-tracker',
    pageTitle: 'Lead Tracker — touristitinerary.vercel.app',
    label: 'Lead tracker',
    headline: 'Never lose an inquiry again.',
    subheadline:
      'Every customer message goes into one list with a clear status, so you always know who to reply to next.',
    problem:
      'Inquiries arrive by WhatsApp, calls and forms. Notes sit in phones and notebooks, and follow-ups get missed.',
    fix: 'One list for every lead. The CRM warns you about duplicate mobile numbers, and every lead shows its status.',
    steps: [
      {
        title: 'Add the lead',
        desc: 'Type the name, mobile number and trip interest. You can also connect WhatsApp Business.',
      },
      {
        title: 'Check for duplicates',
        desc: 'If the number is already in your list, the CRM shows an alert.',
      },
      {
        title: 'Update the status',
        desc: 'Mark the lead as new, quoted, booked or follow up as the customer moves ahead.',
      },
      {
        title: 'Make the quote',
        desc: 'Open the lead and build the itinerary and price from the same screen.',
      },
    ],
    benefits: [
      {
        title: 'Duplicate number alert',
        desc: 'Stop two staff members calling the same customer.',
      },
      {
        title: 'Clear status',
        desc: "See every lead's stage at a glance.",
      },
      {
        title: 'One place for everything',
        desc: 'Calls, forms and WhatsApp inquiries in a single list.',
      },
      {
        title: 'WhatsApp Business link',
        desc: 'Message customers without leaving the CRM.',
      },
    ],
    faqs: [
      {
        q: 'Can I connect WhatsApp?',
        a: 'Yes. Open WhatsApp Integration inside the CRM to connect your WhatsApp Business workflow and send quotes directly.',
      },
      {
        q: 'Can my staff add leads?',
        a: 'Yes. You decide what each staff member can see and do.',
      },
      {
        q: 'Can I export my leads?',
        a: 'Yes. You can export to Excel or CSV at any time.',
      },
    ],
    moreFeatures: ['itinerary-builder', 'pricing-engine', 'pdf-quotes'],
  },
  'itinerary-builder': {
    slug: 'itinerary-builder',
    pageTitle: 'Itinerary Builder — touristitinerary.vercel.app',
    label: 'Itinerary builder',
    headline: 'Build a trip once. Use it again and again.',
    subheadline: 'Create day-by-day plans, save them, and change them for each customer in minutes.',
    problem: 'Every new inquiry means copying an old plan from Word or WhatsApp and fixing it by hand.',
    fix: 'Saved custom itineraries you can open, edit and send. Change days, hotels and sightseeing without starting over.',
    steps: [
      {
        title: 'Start a plan',
        desc: 'Begin with a saved itinerary or create a new one.',
      },
      {
        title: 'Edit the days',
        desc: 'Change the places, hotels and sightseeing for each day.',
      },
      {
        title: 'Add the price',
        desc: 'Your hotel and cab rates fill in the cost automatically.',
      },
      {
        title: 'Share the quote',
        desc: 'Turn the plan into a branded PDF and send it on WhatsApp.',
      },
    ],
    benefits: [
      {
        title: 'Saved plans',
        desc: 'Keep your best-selling routes ready to reuse.',
      },
      {
        title: 'Easy editing',
        desc: 'Add, remove or reorder days quickly.',
      },
      {
        title: 'Linked to your rates',
        desc: 'The price follows the plan you build.',
      },
      {
        title: 'Ready for PDF',
        desc: 'One click to a professional quote.',
      },
    ],
    faqs: [
      {
        q: 'Can I save my own itineraries?',
        a: 'Yes. Saved custom itineraries are part of the CRM.',
      },
      {
        q: 'How fast can I build a new quote?',
        a: 'You can pick any saved day-by-day plan and customize it for a new customer in under two minutes.',
      },
      {
        q: 'Can I use it for any place in India?',
        a: 'Yes. Add your own destinations and plans.',
      },
    ],
    moreFeatures: ['pricing-engine', 'pdf-quotes', 'revenue-gst'],
  },
  'pricing-engine': {
    slug: 'pricing-engine',
    pageTitle: 'Auto Pricing — touristitinerary.vercel.app',
    label: 'Auto pricing engine',
    headline: 'Exact prices, without the calculator.',
    subheadline: 'Add your hotel and cab rates once. The CRM does the math for every quote.',
    problem:
      'Adding hotel, cab and markup by hand is slow, and one wrong number can cost you money.',
    fix: 'Editable rate tables, markup and discount controls, and a total that updates by itself.',
    steps: [
      {
        title: 'Add your rates',
        desc: 'Enter your hotel and cab tariffs. You can edit them any time.',
      },
      {
        title: 'Build the trip',
        desc: 'Choose hotels, nights and cab days in the itinerary.',
      },
      {
        title: 'Set markup and discount',
        desc: 'Decide your profit and any offer for the customer.',
      },
      {
        title: 'Get the final price',
        desc: 'The total appears at once and goes into the PDF.',
      },
    ],
    benefits: [
      {
        title: 'Your own rates',
        desc: 'Use the prices you actually pay.',
      },
      {
        title: 'Markup control',
        desc: 'Add your margin in one step.',
      },
      {
        title: 'Discounts when needed',
        desc: 'Give an offer without recalculating.',
      },
      {
        title: 'Fewer mistakes',
        desc: "The CRM does the sums, so you don't have to.",
      },
    ],
    faqs: [
      {
        q: 'Can I change my rates later?',
        a: 'Yes. Rate tables are editable.',
      },
      {
        q: 'Can I give a discount?',
        a: 'Yes. Add a discount and the total updates.',
      },
      {
        q: 'Does my customer see my markup?',
        a: 'No. Your internal hotel/cab cost and markup stay private — the customer PDF only shows the final package price you choose to share.',
      },
    ],
    moreFeatures: ['pdf-quotes', 'revenue-gst', 'confirmations'],
  },
  'pdf-quotes': {
    slug: 'pdf-quotes',
    pageTitle: '24+ PDF Quotes — touristitinerary.vercel.app',
    label: '24+ branded PDF templates',
    headline: 'Quotes that look like a big brand.',
    subheadline: 'Choose from 24+ branded A4 PDF styles, with your logo and details on every page.',
    problem: 'Plain WhatsApp messages and messy documents make a good agency look small.',
    fix: 'Professional PDF quotes created in your browser, carrying your logo and agency details.',
    steps: [
      {
        title: 'Pick a style',
        desc: 'Choose one of 24+ A4 templates.',
      },
      {
        title: 'Your branding is added',
        desc: 'Your logo and agency details appear automatically.',
      },
      {
        title: 'Review the quote',
        desc: 'Check the itinerary and the price.',
      },
      {
        title: 'Share it',
        desc: 'Download the PDF or send it on WhatsApp.',
      },
    ],
    benefits: [
      {
        title: '24+ styles',
        desc: 'Pick the look that fits your brand.',
      },
      {
        title: 'Your logo everywhere',
        desc: 'Customers remember who sent the quote.',
      },
      {
        title: 'Made in your browser',
        desc: 'PDFs are created on your device and not stored on our server.',
      },
      {
        title: 'Print ready',
        desc: 'Clean A4 pages for print or screen.',
      },
    ],
    faqs: [
      {
        q: 'Are my PDFs stored on your server?',
        a: 'No. They are created in your browser.',
      },
      {
        q: 'Can I change my logo later?',
        a: 'Yes. Upload a new logo any time.',
      },
      {
        q: 'Can I print the quote?',
        a: 'Yes. The PDFs are A4 size.',
      },
    ],
    moreFeatures: ['revenue-gst', 'confirmations', 'destinations'],
  },
  'revenue-gst': {
    slug: 'revenue-gst',
    pageTitle: 'Revenue & GST — touristitinerary.vercel.app',
    label: 'Revenue, incentives and GST',
    headline: 'Know your numbers. Pay your staff fairly.',
    subheadline:
      'See revenue by month and year, give staff clear incentive slips, and create GST invoices.',
    problem: 'Money details sit in Excel sheets and notebooks, and month end becomes a scramble.',
    fix: 'Monthly and yearly revenue views, staff commission with shareable slips, and CGST, SGST and IGST invoices with monthly GST payable.',
    steps: [
      {
        title: 'Record the booking',
        desc: 'Confirmed trips flow into your revenue.',
      },
      {
        title: 'Create the invoice',
        desc: 'Make a CGST, SGST or IGST invoice.',
      },
      {
        title: 'Check your revenue',
        desc: 'View monthly and yearly turnover.',
      },
      {
        title: 'Share incentive slips',
        desc: 'Send each staff member a clear commission slip.',
      },
    ],
    benefits: [
      {
        title: 'Revenue at a glance',
        desc: 'Monthly and yearly numbers in one view.',
      },
      {
        title: 'Incentive slips',
        desc: 'Staff see exactly how their commission was worked out.',
      },
      {
        title: 'GST invoices',
        desc: 'CGST, SGST and IGST, ready to share.',
      },
      {
        title: 'Excel export',
        desc: 'Hand the data to your accountant.',
      },
    ],
    faqs: [
      {
        q: 'Which GST types are supported?',
        a: 'CGST, SGST and IGST.',
      },
      {
        q: 'Does the CRM file my GST return?',
        a: 'No. It prepares invoices and shows the GST payable each month. You or your accountant file the return.',
      },
      {
        q: 'Can I export data for my accountant?',
        a: 'Yes. Export to Excel or CSV.',
      },
    ],
    moreFeatures: ['confirmations', 'destinations', 'branding-staff'],
  },
  confirmations: {
    slug: 'confirmations',
    pageTitle: 'Hotel & Cab Dispatch — touristitinerary.vercel.app',
    label: 'Hotel and driver confirmations',
    headline: 'Everyone knows the plan before the trip.',
    subheadline: 'Send dated confirmations to hotels and drivers in a few clicks.',
    problem: 'Plans sit in phone chats. Hotels and drivers miss details, and travellers pay the price.',
    fix: 'Dated hotel and driver confirmations created straight from the booking.',
    steps: [
      {
        title: 'Open the booking',
        desc: 'Start from the trip you have confirmed.',
      },
      {
        title: 'Create the confirmation',
        desc: 'Pick hotel or driver and check the dates.',
      },
      {
        title: 'Send it',
        desc: 'Share it with the hotel or driver.',
      },
      {
        title: 'Keep a record',
        desc: 'Find it again whenever you need.',
      },
    ],
    benefits: [
      {
        title: 'Hotel confirmations',
        desc: 'Dates, rooms and guest details in one place.',
      },
      {
        title: 'Driver confirmations',
        desc: 'Pickup time, place and vehicle, written clearly.',
      },
      {
        title: 'Dated and clear',
        desc: 'No confusion about when and where.',
      },
      {
        title: 'Fewer calls',
        desc: 'Spend less time on the phone before each trip.',
      },
    ],
    faqs: [
      {
        q: 'What is on a confirmation?',
        a: 'Guest name, check-in/check-out dates, room count, pickup point/time, vehicle type, and driver details.',
      },
      {
        q: 'Can I send it on WhatsApp?',
        a: 'Yes. Share it like any other file.',
      },
      {
        q: 'Can I find old confirmations?',
        a: 'Yes. Open the booking to see what was sent.',
      },
    ],
    moreFeatures: ['destinations', 'branding-staff', 'lead-tracker'],
  },
  destinations: {
    slug: 'destinations',
    pageTitle: 'Destination Catalog — touristitinerary.vercel.app',
    label: 'Destination database',
    headline: 'All your places, hotels and sightseeing in one place.',
    subheadline:
      'Build your own destination database and reuse it in every itinerary and quote.',
    problem: 'Details about places, hotels and routes are spread across files and memory.',
    fix: 'A destination database you can fill with places across India, with editable hotel and cab tariffs.',
    steps: [
      {
        title: 'Add a destination',
        desc: 'Create a place such as Gangtok, Jaipur or Munnar.',
      },
      {
        title: 'Add hotels and sightseeing',
        desc: 'List the hotels and sights you sell there.',
      },
      {
        title: 'Add cab routes and rates',
        desc: 'Keep your transport prices up to date.',
      },
      {
        title: 'Use it in itineraries',
        desc: 'Pick from your own database while you plan.',
      },
    ],
    benefits: [
      {
        title: 'Any place in India',
        desc: 'Cover every region you sell.',
      },
      {
        title: 'Easy to update',
        desc: 'Change rates or details when they change.',
      },
      {
        title: 'Reused everywhere',
        desc: 'Itineraries and prices pull from the same data.',
      },
      {
        title: 'One source of truth',
        desc: 'Your whole team works from the same information.',
      },
    ],
    faqs: [
      {
        q: 'Does the CRM come with data?',
        a: 'Yes. It covers 124+ Indian locations across Sikkim, Darjeeling, Kashmir, Ladakh, Himachal, Meghalaya, Arunachal, Rajasthan, Goa, Kerala, Tamil Nadu, Andaman & more — and you can add your own.',
      },
      {
        q: 'Can I add my own places?',
        a: 'Yes. Add any destination you sell.',
      },
      {
        q: 'Can my team use the same data?',
        a: 'Yes, according to the access you give each person.',
      },
    ],
    moreFeatures: ['branding-staff', 'lead-tracker', 'itinerary-builder'],
  },
  'branding-staff': {
    slug: 'branding-staff',
    pageTitle: 'Branding & Staff — touristitinerary.vercel.app',
    label: 'Agency branding and staff',
    headline: 'Your agency, your brand, your team.',
    subheadline: 'Add your logo and agency details, invite staff, and control who sees what.',
    problem:
      'Everyone shares one login or one sheet, and customers see nothing that says who you are.',
    fix: 'Your branding on every quote, plus staff permissions and Excel export.',
    steps: [
      {
        title: 'Upload your logo',
        desc: 'Add it once and it appears on every PDF.',
      },
      {
        title: 'Add agency details',
        desc: 'Name, address and contact for your quotes.',
      },
      {
        title: 'Add your staff',
        desc: 'Create a login for each team member.',
      },
      {
        title: 'Set their access',
        desc: 'Choose what each person can see and do.',
      },
    ],
    benefits: [
      {
        title: 'Branded quotes',
        desc: 'Your logo on every page.',
      },
      {
        title: 'Staff permissions',
        desc: 'Sales, accounts and admins see what they need.',
      },
      {
        title: 'One team workspace',
        desc: 'No more shared sheets.',
      },
      {
        title: 'Export any time',
        desc: 'Your data can leave in Excel whenever you want.',
      },
    ],
    faqs: [
      {
        q: 'How many staff can I add?',
        a: 'Agency admins can create staff accounts for their sales, operations, and accounts team under their company workspace.',
      },
      {
        q: 'Can I limit what staff see?',
        a: 'Yes. Set permissions for each person.',
      },
      {
        q: 'Can I export my data?',
        a: 'Yes. Export to Excel at any time.',
      },
    ],
    moreFeatures: ['lead-tracker', 'itinerary-builder', 'pricing-engine'],
  },
};
