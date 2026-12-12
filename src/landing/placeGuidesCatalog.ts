import { DESTINATIONS_CATALOG, type DestinationCircuit } from './destinationsCatalog';
import { getDestinationVisual } from '../lib/destinationImages';

export interface CrmBenefitItem {
  badge: string;
  title: string;
  detail: string;
}

export interface PlaceGuide {
  slug: string;
  name: string;
  circuitSlug: string;
  circuitName: string;
  stateOrArea: string;
  region: DestinationCircuit['region'];
  tagline: string;
  overview: string;
  bestSeason: string;
  suggestedDuration: string;
  recommendedNiche: string;
  image: string;
  crmBenefits: CrmBenefitItem[];
  agencyTips: string[];
  siblingPlaces: Array<{ name: string; slug: string }>;
}

export function slugifyPlace(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const PLACE_CUSTOM_SUMMARIES: Record<
  string,
  { tagline: string; overview: string; bestSeason?: string; suggestedDuration?: string }
> = {
  gangtok: {
    tagline: 'Vibrant Himalayan capital of Sikkim, base for East & North Sikkim tour packages.',
    overview:
      'Gangtok is the operational hub for most Sikkim itineraries — connecting MG Marg leisure stays with Tsomgo Lake day trips and onward transfers towards Lachen, Lachung, and Pelling.',
  },
  'tsomgo-lake': {
    tagline: 'Glacial high-altitude lake excursion framed by dramatic snow ridges near Gangtok.',
    overview:
      'Tsomgo (Changu) Lake is one of Sikkim’s highest-demand sightseeing excursions, popular across family, group, and honeymoon tour inquiries.',
  },
  'baba-mandir': {
    tagline: 'Sacred mountain shrine visited alongside Tsomgo Lake on East Sikkim routes.',
    overview:
      'Frequently bundled with Tsomgo Lake day excursions, Baba Mandir is a heartfelt stop for Indian domestic tour groups travelling across East Sikkim.',
  },
  'nathula-pass': {
    tagline: 'High mountain Silk Route border pass accessible on seasonal permit days.',
    overview:
      'Nathula Pass is a top high-altitude add-on for Indian nationals booking East Sikkim itineraries, requiring clear seasonal and permit-day disclosures in quotations.',
  },
  lachen: {
    tagline: 'Quiet alpine valley base for early-morning Gurudongmar Lake expeditions.',
    overview:
      'Lachen serves as the overnight gateway in North Sikkim packages, typically paired with Lachung and Yumthang Valley multi-night routes.',
  },
  lachung: {
    tagline: 'Scenic riverside mountain hamlet leading to Yumthang Valley and Zero Point.',
    overview:
      'Lachung is prized by families and snow-seekers for cozy mountain stays and easy access to springtime rhododendrons and winter snow meadows.',
  },
  'yumthang-valley': {
    tagline: 'Sikkim’s famed Valley of Flowers, glowing with spring blooms and winter snow.',
    overview:
      'Yumthang Valley anchors North Sikkim holiday packages and pairs naturally with hot springs and seasonal snow extensions.',
  },
  'gurudongmar-lake': {
    tagline: 'High-altitude glacial lake set amidst stark snow-draped Himalayan peaks.',
    overview:
      'One of India’s most breathtaking alpine lakes, best sold with realistic acclimatization and weather-contingency notes inside client itineraries.',
  },
  pelling: {
    tagline: 'West Sikkim ridge famous for skywalks, Pemayangtse Monastery, and Kanchenjunga views.',
    overview:
      'Pelling adds peaceful heritage monasteries, waterfalls, and glass skywalk views to multi-destination Gangtok–Darjeeling packages.',
  },
  zuluk: {
    tagline: 'Dramatic zigzag mountain loops along East Sikkim’s Old Silk Route.',
    overview:
      'Zuluk attracts offbeat road-trip and photography clients seeking serene homestays and panoramic sunrise ridges.',
  },
  'darjeeling-town': {
    tagline: 'Queen of the Hills — heritage tea gardens, Mall Road walks, and Kanchenjunga mornings.',
    overview:
      'Darjeeling remains one of India’s most booked hill stations for families, schools, and honeymooners arriving via NJP / Bagdogra.',
  },
  'tiger-hill': {
    tagline: 'Iconic pre-dawn viewpoint glowing gold across Kanchenjunga peaks.',
    overview:
      'Tiger Hill sunrise is a signature line item on almost every Darjeeling quotation, bundled cleanly with Batasia Loop and Ghoom Monastery.',
  },
  kalimpong: {
    tagline: 'Calm ridge town celebrated for nurseries, Deolo Hill views, and heritage monasteries.',
    overview:
      'Kalimpong fits cleanly as a relaxed 1–2 night addition between Gangtok and Darjeeling itineraries.',
  },
  srinagar: {
    tagline: 'Houseboats on Dal Lake, Shikara rides, and terraced Mughal Gardens.',
    overview:
      'Srinagar anchors every Kashmir tour package — connecting arrivals to Gulmarg, Pahalgam, and Sonamarg excursions.',
  },
  gulmarg: {
    tagline: 'World-renowned snow meadow, Gondola cable car phases, and winter skiing slopes.',
    overview:
      'Gulmarg drives massive honeymoon and winter snow inquiry volume across India, benefiting from clear Gondola and cab add-on breakdowns.',
  },
  pahalgam: {
    tagline: 'Lush Lidder river valley gateway to Betaab Valley, Aru, and Baisaran.',
    overview:
      'Pahalgam gives Kashmir itineraries scenic riverside resort stays and easy union-cab day excursions.',
  },
  'leh-ladakh': {
    tagline: 'Trans-Himalayan desert valleys, Buddhist monasteries, and iconic mountain passes.',
    overview:
      'Leh Ladakh itineraries demand clear acclimatization days, SUV/Innova transport pricing, and permit clarity — easy to standardize inside Super Travel Agency CRM.',
  },
  'manali-and-solang': {
    tagline: 'Snow-capped Kullu valley hub with Solang adventure slopes and Atal Tunnel corridor.',
    overview:
      'Manali generates year-round family, Volvo-package, and youth group leads requiring quick room + cab cost turnaround.',
  },
  shimla: {
    tagline: 'Heritage Ridge, Mall Road strolls, and pine-clad Kufri day excursions.',
    overview:
      'Shimla combines smoothly with Manali or Chandigarh pickups into crisp 4–7 night Himachal quotes.',
  },
  shillong: {
    tagline: 'Scotland of the East — pine hills, Umiam Lake, and gateway to Meghalaya waterfalls.',
    overview:
      'Shillong serves as the base for Cherrapunji, Dawki, and Mawlynnong circuits across North-East India.',
  },
  'cherrapunji-sohra': {
    tagline: 'Dramatic misty cliffs, cascading waterfalls, and natural limestone caves.',
    overview:
      'Cherrapunji shines in eco-tourism and family itineraries seeking waterfalls, living root bridges, and valley viewpoints.',
  },
  tawang: {
    tagline: 'Magnificent Himalayan monastery town reached across high Sela Pass ridges.',
    overview:
      'Tawang itineraries span multi-night road journeys via Dirang and Bomdila, where structured day-wise itineraries win client trust immediately.',
  },
  jaipur: {
    tagline: 'India’s Pink City — Amber Fort, City Palace, Hawa Mahal, and royal bazaars.',
    overview:
      'Jaipur anchors Rajasthan palace circuits and Golden Triangle packages for domestic and inbound travellers.',
  },
  udaipur: {
    tagline: 'City of Lakes with romantic marble palaces and Aravalli sunset viewpoints.',
    overview:
      'Udaipur is a top luxury and honeymoon circuit in Rajasthan, pairing smoothly with Jodhpur and Mount Abu.',
  },
  'north-and-south-goa': {
    tagline: 'Golden beaches, heritage churches, coastal forts, and resort-style holidays.',
    overview:
      'Goa generates high-volume group, couple, and corporate quotes where per-person pricing breakdowns speed up closures.',
  },
  munnar: {
    tagline: 'Misty emerald tea plantations and cool Western Ghats hills in Kerala.',
    overview:
      'Munnar forms the heart of Kerala honeymoon and family holidays paired with Thekkady and Alleppey houseboats.',
  },
  'alleppey-backwaters': {
    tagline: 'Tranquil palm-lined canals and traditional Kerala houseboat stays.',
    overview:
      'Alleppey backwater packages sell best with transparent meal plan (AP/MAP) and houseboat category pricing in PDF quotes.',
  },
  'ooty-and-coonoor': {
    tagline: 'Nilgiri tea hills, heritage rail charm, gardens, and misty viewpoints.',
    overview:
      'Ooty pairs seamlessly with Coonoor, Mysuru, and Coorg for South India family and group itineraries.',
  },
  'havelock-island-swaraj-dweep': {
    tagline: 'Turquoise Andaman bays, Radhanagar sunsets, and coral reef adventures.',
    overview:
      'Havelock Island requires clear multi-island ferry and hotel night splits in every Andaman quotation.',
  },
};

export function getCrmBenefitsForPlace(placeName: string): CrmBenefitItem[] {
  return [
    {
      badge: 'Pricing Engine',
      title: `Auto-Calculate ${placeName} Package Cost in Seconds`,
      detail: `Combine hotel room nights, vehicle class (Sedan, Innova, Crysta, Tempo Traveller), sightseeing, permits, meals, and your agency markup for ${placeName} without manual calculator errors.`,
    },
    {
      badge: 'Branded A4 PDF',
      title: `Send Premium ${placeName} Quotations on WhatsApp`,
      detail: `Generate crisp A4 PDFs featuring your own agency logo, colors, hotel & vehicle breakdown, editable day-wise ${placeName} itinerary, and destination imagery — ready to share directly on WhatsApp.`,
    },
    {
      badge: 'Editable Quotes',
      title: 'Instant Re-Editing When Clients Change Dates or Hotels',
      detail: `Clients upgrading hotels or shifting ${placeName} travel dates? Open any saved quotation summary, tweak rates or rooms, and export a fresh updated PDF in seconds.`,
    },
    {
      badge: 'Google Drive & Excel',
      title: 'Store Client Data in Your Own Google Drive & Export Excel',
      detail: `Platform servers never lock your customer list or store PDFs. Link your company Google Drive folder and export ${placeName} client leads to Microsoft Excel (.xlsx) or CSV anytime.`,
    },
    {
      badge: 'Lead & Status Control',
      title: 'Never Miss a Follow-Up or Duplicate Inquiry',
      detail: `Auto-generated unique Inquiry IDs, Pending/Confirmed/Cancelled pipeline filters, and destination-wise revenue summaries keep your sales team organized.`,
    },
    {
      badge: 'Zero Extra Software Cost',
      title: 'Chrome & Installable App — Built for Free-Tier Scale',
      detail: `Run Super Travel Agency CRM smoothly inside Google Chrome or install it as a desktop/mobile PWA with staff login permissions and OTP-verified onboarding.`,
    },
  ];
}

export const PLACE_GUIDES: PlaceGuide[] = (() => {
  const seen = new Set<string>();
  const resolved = DESTINATIONS_CATALOG.map((circuit) => {
    const entries = circuit.keyPlaces.map((name) => {
      const baseSlug = slugifyPlace(name);
      let uniqueSlug = baseSlug;
      if (uniqueSlug === circuit.slug || seen.has(uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${circuit.slug.split('-')[0]}`;
      }
      seen.add(uniqueSlug);
      return { name, baseSlug, slug: uniqueSlug };
    });
    return { circuit, entries };
  });

  const list: PlaceGuide[] = [];

  for (const { circuit, entries } of resolved) {
    for (const entry of entries) {
      const custom = PLACE_CUSTOM_SUMMARIES[entry.baseSlug];
      const visual = getDestinationVisual(entry.name, circuit.stateOrArea, circuit.region);

      list.push({
        slug: entry.slug,
        name: entry.name,
        circuitSlug: circuit.slug,
        circuitName: circuit.name,
        stateOrArea: circuit.stateOrArea,
        region: circuit.region,
        tagline:
          custom?.tagline ??
          `Curated Indian travel destination in ${circuit.stateOrArea}, ideal for ${circuit.recommendedNiche.toLowerCase()}.`,
        overview:
          custom?.overview ??
          `${entry.name} is a key highlight of the ${circuit.name} (${circuit.stateOrArea}). Travel agencies on Super Travel Agency CRM add ${entry.name} directly into customizable multi-day itineraries with admin-defined hotel rooms, vehicle tariffs, and transparent PDF breakdowns.`,
        bestSeason: custom?.bestSeason ?? circuit.bestSeason,
        suggestedDuration: custom?.suggestedDuration ?? circuit.suggestedDuration,
        recommendedNiche: circuit.recommendedNiche,
        image: visual.url,
        crmBenefits: getCrmBenefitsForPlace(entry.name),
        agencyTips: [
          `Add your verified ${entry.name} hotel room rates (EP / CP / MAP / AP) once inside Hotel Management for one-click quoting.`,
          `Pair ${entry.name} with other ${circuit.name} stops in the Day-wise Itinerary Builder and edit sightseeing lines before PDF download.`,
          ...circuit.travelNotes,
        ],
        siblingPlaces: entries
          .filter((p) => p.slug !== entry.slug)
          .map((p) => ({ name: p.name, slug: p.slug })),
      });
    }
  }

  return list;
})();

export function getPlaceGuideBySlug(slug: string): PlaceGuide | undefined {
  return PLACE_GUIDES.find((p) => p.slug === slug);
}
