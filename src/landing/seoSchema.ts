import { DESTINATIONS_CATALOG, LANDING_FAQS } from './destinationsCatalog';

export function buildLandingJsonLd(): Record<string, unknown> {
  const origin =
    typeof window !== 'undefined' &&
    window.location?.origin &&
    !window.location.origin.includes('127.0.0.1') &&
    !window.location.origin.includes('localhost')
      ? window.location.origin
      : 'https://touristitinerary.vercel.app';

  const allPlaces = DESTINATIONS_CATALOG.flatMap((circuit) =>
    circuit.keyPlaces.slice(0, 4).map((place) => `${place} (${circuit.stateOrArea})`)
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'Super Tourist Place',
        slogan: 'Discover More. Travel Better.',
        alternateName: 'Super Travel Agency CRM',
        url: origin,
        logo: `${origin}/images/super-tourist-place-logo.png`,
        founder: {
          '@type': 'Person',
          name: 'Tafazzul Aman',
        },
        areaServed: { '@type': 'Country', name: 'India' },
        description:
          'Pan-India travel destination showcase and automated tour agency quotation CRM covering Sikkim, Darjeeling, Kashmir, Ladakh, Himachal Pradesh, Meghalaya, Arunachal Pradesh, Rajasthan, Goa, Kerala, Tamil Nadu, Andaman, and all domestic Indian circuits.',
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: 'Super Tourist Place',
        publisher: { '@id': `${origin}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Super Travel Agency CRM',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web Browser, Chrome, Windows, macOS, Android, iOS (PWA)',
        url: `${origin}/supertravelagency`,
        author: { '@id': `${origin}/#organization` },
        offers: [
          {
            '@type': 'Offer',
            name: '1-Month Free Trial (Full Access)',
            price: '0',
            priceCurrency: 'INR',
            description:
              '30-day full-access free trial with OTP verification, branded A4 PDFs, all Indian destinations, and Google Drive client storage.',
          },
          {
            '@type': 'Offer',
            name: 'Monthly Plan',
            price: '2000',
            priceCurrency: 'INR',
            description: 'Full access CRM subscription at ₹2,000 per month.',
          },
          {
            '@type': 'Offer',
            name: 'Yearly Plan',
            price: '6000',
            priceCurrency: 'INR',
            description: 'Annual full-access CRM subscription at ₹6,000 per year only.',
          },
        ],
        featureList: [
          'Automatic Tour Package Pricing Engine',
          'Browser-side Branded A4 PDF Quotation Generator with Edit Support',
          'Pan-India Destination, Hotel, and Vehicle Master Database',
          'Day-wise Customizable Tour Itinerary Builder',
          'OTP-verified Company Registration & Platform Admin Approval',
          'Company-owned Google Drive Client Backup & Excel/CSV Export',
        ],
      },
      {
        '@type': 'TravelAgency',
        name: 'Super Tourist Place — Pan-India Network',
        url: origin,
        logo: `${origin}/images/super-tourist-place-logo.png`,
        founder: { '@type': 'Person', name: 'Tafazzul Aman' },
        areaServed: [
          'Sikkim',
          'Darjeeling',
          'Kashmir',
          'Ladakh',
          'Himachal Pradesh',
          'Uttarakhand',
          'Meghalaya',
          'Arunachal Pradesh',
          'Assam',
          'Rajasthan',
          'Goa',
          'Gujarat',
          'Maharashtra',
          'Kerala',
          'Tamil Nadu',
          'Karnataka',
          'Odisha',
          'Madhya Pradesh',
          'Andaman and Nicobar Islands',
          'Lakshadweep',
        ],
        knowsAbout: allPlaces.slice(0, 36),
      },
      {
        '@type': 'ItemList',
        name: 'All-India Tour Circuits Featured on Super Tourist Place',
        numberOfItems: DESTINATIONS_CATALOG.length,
        itemListElement: DESTINATIONS_CATALOG.map((circuit, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: circuit.name,
          url: `${origin}/destinations/${circuit.slug}`,
          description: `${circuit.tagline} Includes ${circuit.keyPlaces.join(', ')}.`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: LANDING_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
