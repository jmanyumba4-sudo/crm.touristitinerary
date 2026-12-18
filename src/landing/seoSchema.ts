import { DESTINATIONS_CATALOG, LANDING_FAQS } from './destinationsCatalog';

export function buildLandingJsonLd(): Record<string, unknown> {
  const origin =
    typeof window !== 'undefined' &&
    window.location?.origin &&
    !window.location.origin.includes('127.0.0.1') &&
    !window.location.origin.includes('localhost')
      ? window.location.origin
      : 'https://touristitinerary.vercel.app';

  const brandName = 'touristitinerary.vercel.app';

  const allPlaces = DESTINATIONS_CATALOG.flatMap((circuit) =>
    circuit.keyPlaces.slice(0, 4).map((place) => `${place} (${circuit.stateOrArea})`)
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: brandName,
        slogan: 'Discover More. Travel Better.',
        alternateName: ['Tourist Itinerary', 'Tourist Itinerary CRM'],
        url: `${origin}/`,
        sameAs: [
          'https://crm-touristitinerary.vercel.app',
          `${origin}/founder`,
          `${origin}/pricing`,
        ],
        logo: `${origin}/images/tourist-itinerary-logo.png`,
        email: 'supportitinerary@gmail.com',
        founder: {
          '@type': 'Person',
          name: 'Tafazzul Aman',
          jobTitle: 'Founder & Product Architect',
          url: `${origin}/founder`,
        },
        publishingPrinciples: `${origin}/privacy-policy`,
        termsOfService: `${origin}/terms-and-conditions`,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'supportitinerary@gmail.com',
          areaServed: 'IN',
          availableLanguage: ['English', 'Hindi'],
        },
        areaServed: { '@type': 'Country', name: 'India' },
        description:
          'All-India travel agency CRM and tour itinerary platform on touristitinerary.vercel.app covering Sikkim, Darjeeling, Kashmir, Ladakh, Himachal, Uttarakhand, Rajasthan, Goa, Kerala, Meghalaya & Islands.',
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: `${origin}/`,
        name: brandName,
        alternateName: 'Tourist Itinerary',
        publisher: { '@id': `${origin}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${origin}/#software`,
        name: `${brandName} CRM`,
        alternateName: 'Tourist Itinerary CRM',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web Browser, Chrome, Windows, macOS, Android, iOS (PWA)',
        url: `${origin}/`,
        author: { '@id': `${origin}/#organization` },
        offers: [
          {
            '@type': 'Offer',
            name: '1-Month Free Trial (Full Access)',
            price: '0',
            priceCurrency: 'INR',
            description:
              '30-day full-access free trial with branded A4 PDFs, all Indian destinations, and Google Drive storage.',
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
          'OTP-verified Company Registration & Admin Approval',
          'Company-owned Google Drive Client Backup & Excel/CSV Export',
        ],
      },
      {
        '@type': ['TravelAgency', 'LocalBusiness'],
        '@id': `${origin}/#localbusiness`,
        name: brandName,
        alternateName: 'Tourist Itinerary',
        url: `${origin}/`,
        image: `${origin}/images/destinations/gangtok.jpg`,
        logo: `${origin}/images/tourist-itinerary-logo.png`,
        email: 'supportitinerary@gmail.com',
        priceRange: '₹0 - ₹6,000',
        founder: { '@type': 'Person', name: 'Tafazzul Aman' },
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
        },
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '20:00',
        },
        areaServed: [
          'India',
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
        name: 'All-India Tour Circuits Featured on touristitinerary.vercel.app',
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
