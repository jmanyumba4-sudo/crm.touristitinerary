export type LandingRegionId =
  | 'All'
  | 'East & Himalayas'
  | 'North-East India'
  | 'North India'
  | 'West & Central India'
  | 'South India'
  | 'Islands';

export interface DestinationCircuit {
  slug: string;
  id: string;
  name: string;
  stateOrArea: string;
  region: Exclude<LandingRegionId, 'All'>;
  tagline: string;
  overview: string;
  keyPlaces: string[];
  recommendedNiche: string;
  bestSeason: string;
  suggestedDuration: string;
  highlights: Array<{ title: string; detail: string }>;
  travelNotes: string[];
  image: string;
}

export const LANDING_REGION_TABS: Array<{ id: LandingRegionId; label: string }> = [
  { id: 'All', label: 'All India' },
  { id: 'East & Himalayas', label: 'Sikkim, Darjeeling & East' },
  { id: 'North-East India', label: 'Meghalaya, Arunachal & North-East' },
  { id: 'North India', label: 'Kashmir, Ladakh, Himachal & North' },
  { id: 'West & Central India', label: 'Rajasthan, Goa, Gujarat, MP & West' },
  { id: 'South India', label: 'Kerala, Tamil Nadu, Karnataka & South' },
  { id: 'Islands', label: 'Andaman & Lakshadweep' },
];

export const DESTINATIONS_CATALOG: DestinationCircuit[] = [
  {
    slug: 'sikkim',
    id: 'sikkim-circuit',
    name: 'Sikkim Complete Circuit',
    stateOrArea: 'Sikkim, India',
    region: 'East & Himalayas',
    tagline: 'Alpine glacial lakes, rhododendron valleys, high passes, and Himalayan monasteries.',
    overview:
      'Sikkim blends clean Himalayan hill towns, crisp snow viewpoints, sacred monasteries, and dramatic East/North/West circuits ideal for family holidays, honeymoons, and mountain explorers.',
    keyPlaces: [
      'Gangtok',
      'Tsomgo Lake',
      'Baba Mandir',
      'Nathula Pass',
      'Lachen',
      'Lachung',
      'Yumthang Valley',
      'Gurudongmar Lake',
      'Pelling',
      'Ravangla',
      'Namchi',
      'Zuluk (Silk Route)',
    ],
    recommendedNiche: 'Family, Honeymoon, Snow & Adventure Agencies',
    bestSeason: 'March – June & October – December',
    suggestedDuration: '5 Nights / 6 Days to 8 Nights / 9 Days',
    highlights: [
      { title: 'East Sikkim Lakes & Passes', detail: 'Day excursions from Gangtok to Tsomgo Lake, Baba Mandir, and seasonal Nathula Pass.' },
      { title: 'North Sikkim Snow Valleys', detail: 'Multi-night Lachen & Lachung routes leading to Yumthang Valley and Gurudongmar Lake.' },
      { title: 'West & South Serenity', detail: 'Pelling skywalks, Ravangla Buddha Park, Namchi Chardham, and scenic Zuluk loops.' },
    ],
    travelNotes: [
      'Protected and border areas require valid ID documents and seasonal permits subject to local administration.',
      'High-altitude roads depend on daily weather and snow clearance.',
    ],
    image: '/images/destinations/gangtok.jpg',
  },
  {
    slug: 'darjeeling',
    id: 'darjeeling-kalimpong',
    name: 'Darjeeling, Kalimpong & Bengal',
    stateOrArea: 'West Bengal, India',
    region: 'East & Himalayas',
    tagline: 'Kanchenjunga sunrises, heritage toy-train ridges, tea gardens, and mangrove deltas.',
    overview:
      'From colonial hill ridges and rolling emerald tea gardens in Darjeeling and Kalimpong to quiet pine hamlets, Dooars wildlife corridors, and cultural Kolkata, West Bengal offers year-round variety.',
    keyPlaces: [
      'Darjeeling Town',
      'Tiger Hill',
      'Batasia Loop',
      'Ghoom Monastery',
      'Mirik',
      'Lamahatta',
      'Rock Garden',
      'Peace Pagoda',
      'Tinchuley',
      'Takdah',
      'Kalimpong',
      'Dooars',
      'Sundarbans & Kolkata',
    ],
    recommendedNiche: 'Hill Station, Tea Tourism & Family Leisure Agencies',
    bestSeason: 'March – May & October – December',
    suggestedDuration: '3 Nights / 4 Days to 6 Nights / 7 Days',
    highlights: [
      { title: 'Darjeeling Dawn & Heritage', detail: 'Early sunrise over Kanchenjunga from Tiger Hill, Batasia Loop, and Ghoom Monastery.' },
      { title: 'Offbeat Pine Villages', detail: 'Quiet stays across Lamahatta, Tinchuley, Takdah, Mirik Lake, and Kalimpong hills.' },
      { title: 'Dooars & Bengal Plains', detail: 'Forest lodges near Gorumara/Jaldapara paired with Kolkata and Sundarbans river circuits.' },
    ],
    travelNotes: [
      'Early-morning viewpoints require pre-dawn departures and clear skies.',
      'Easily combined with Gangtok and Pelling packages via NJP / Bagdogra.',
    ],
    image: '/images/destinations/darjeeling.jpg',
  },
  {
    slug: 'kashmir-ladakh',
    id: 'kashmir-ladakh',
    name: 'Kashmir & Ladakh Circuits',
    stateOrArea: 'Jammu & Kashmir & Ladakh, India',
    region: 'North India',
    tagline: 'Shikara lake stays, alpine meadows, winter snow slopes, and trans-Himalayan passes.',
    overview:
      'Kashmir pairs romantic houseboats and lush pine valleys with world-class winter snow experiences in Gulmarg, while Ladakh opens dramatic monastic deserts, sand dunes in Nubra, and turquoise Pangong waters.',
    keyPlaces: [
      'Srinagar & Dal Lake',
      'Gulmarg',
      'Pahalgam',
      'Sonamarg',
      'Leh Ladakh',
      'Nubra Valley',
      'Pangong Tso',
      'Zanskar',
    ],
    recommendedNiche: 'Honeymoon, Winter Snow & Expedition Agencies',
    bestSeason: 'April – October (Snow sports Dec – Feb in Gulmarg)',
    suggestedDuration: '5 Nights / 6 Days to 9 Nights / 10 Days',
    highlights: [
      { title: 'Classic Kashmir Valley', detail: 'Mughal Gardens, Dal Lake Shikara rides, Pahalgam Lidder valley, and Sonamarg glaciers.' },
      { title: 'Gulmarg Gondola & Snow', detail: 'Gondola cable phases and winter skiing slopes surrounded by pine forests.' },
      { title: 'Ladakh High Passes', detail: 'Acclimatized Leh itineraries covering Khardung La, Nubra dunes, and Pangong Lake.' },
    ],
    travelNotes: [
      'Gradual altitude acclimatization is essential for Leh and Nubra circuits.',
      'Sonamarg and high mountain passes follow seasonal weather openings.',
    ],
    image: '/images/destinations/kashmir.jpg',
  },
  {
    slug: 'himachal-uttarakhand',
    id: 'himachal-uttarakhand',
    name: 'Himachal Pradesh & Uttarakhand',
    stateOrArea: 'Himachal & Uttarakhand, India',
    region: 'North India',
    tagline: 'Pine hill stations, snow valleys, river rafting, wildlife safaris, and spiritual towns.',
    overview:
      'India’s beloved western Himalayan states deliver easy road connectivity from Chandigarh and Delhi to family-friendly hill stations, adventure hubs like Solang and Rishikesh, and tranquil pine lakes.',
    keyPlaces: [
      'Shimla',
      'Manali & Solang',
      'Dharamshala & McLeodganj',
      'Dalhousie & Khajjiar',
      'Spiti Valley',
      'Kasol',
      'Nainital',
      'Mussoorie',
      'Rishikesh & Haridwar',
      'Auli',
      'Jim Corbett',
    ],
    recommendedNiche: 'Youth, Family, Wildlife & Pilgrimage Operators',
    bestSeason: 'March – June & September – December',
    suggestedDuration: '4 Nights / 5 Days to 8 Nights / 9 Days',
    highlights: [
      { title: 'Shimla – Manali Classic Trail', detail: 'Mall Road evenings, Kufri ridges, Hadimba Temple, Solang Valley, and Atal Tunnel.' },
      { title: 'Dharamshala & Dalhousie', detail: 'Monastery serenity in McLeodganj paired with Khajjiar alpine meadows.' },
      { title: 'Uttarakhand Lakes & Ganga', detail: 'Nainital boat lakes, Mussoorie hills, Jim Corbett safaris, and Ganga Aarti in Rishikesh.' },
    ],
    travelNotes: [
      'Monsoon landslides can impact hill road transit timings; keep buffer time.',
      'Confirm wildlife safari and high-pass access schedules prior to departure.',
    ],
    image: '/images/destinations/himachal.jpg',
  },
  {
    slug: 'meghalaya-assam',
    id: 'meghalaya-assam',
    name: 'Meghalaya & Assam Gateways',
    stateOrArea: 'Meghalaya & Assam, India',
    region: 'North-East India',
    tagline: 'Living root bridges, cascading waterfalls, crystal rivers, and Brahmaputra heritage.',
    overview:
      'Known as the Abode of Clouds, Meghalaya features limestone caves, clean heritage villages, and turquoise rivers paired effortlessly with Assam’s wildlife sanctuaries and river islands.',
    keyPlaces: [
      'Shillong',
      'Cherrapunji (Sohra)',
      'Dawki',
      'Mawlynnong',
      'Kaziranga',
      'Guwahati',
      'Majuli River Island',
    ],
    recommendedNiche: 'Nature, Waterfall & Eco-Tourism Agencies',
    bestSeason: 'October – May',
    suggestedDuration: '5 Nights / 6 Days to 7 Nights / 8 Days',
    highlights: [
      { title: 'Shillong & Cherrapunji Falls', detail: 'Nohkalikai Falls, Seven Sisters Falls, limestone caves, and Umiam Lake viewpoints.' },
      { title: 'Dawki & Mawlynnong', detail: 'Clear Umngot river boating and traditional living root bridge treks.' },
      { title: 'Kaziranga & Majuli', detail: 'Wildlife sanctuary experiences in Assam paired with Kamakhya and Majuli satras.' },
    ],
    travelNotes: [
      'River clarity at Dawki is typically highest after monsoon months (autumn–winter).',
      'National park safari zones open seasonally.',
    ],
    image: '/images/destinations/meghalaya.jpg',
  },
  {
    slug: 'arunachal-northeast',
    id: 'arunachal-northeast',
    name: 'Arunachal & North-East Sisters',
    stateOrArea: 'AR, NL, MN, TR & MZ, India',
    region: 'North-East India',
    tagline: 'Monasteries in the clouds, terraced valleys, floating lakes, and rich tribal heritage.',
    overview:
      'India’s eastern frontier spanning Arunachal Pradesh, Nagaland, Manipur, Tripura, and Mizoram unlocks unforgettable monastery trails, bamboo plateaus, and cultural circuits for offbeat travellers.',
    keyPlaces: [
      'Tawang',
      'Dirang & Bomdila',
      'Ziro Valley',
      'Kohima & Dzukou Valley',
      'Imphal & Loktak Lake',
      'Agartala & Unakoti',
      'Aizawl & Reiek Hills',
    ],
    recommendedNiche: 'Offbeat Explorer, Cultural & Himalayan Monastery Operators',
    bestSeason: 'March – May & October – December',
    suggestedDuration: '6 Nights / 7 Days to 10 Nights / 11 Days',
    highlights: [
      { title: 'Tawang Monastery Trail', detail: 'High Sela Pass crossings, Bomdila viewpoints, Dirang hot springs, and Tawang Monastery.' },
      { title: 'Ziro & Kohima Heritage', detail: 'Apatani pine villages in Ziro alongside historic Kohima and Dzukou meadows.' },
      { title: 'Manipur, Tripura & Mizoram', detail: 'Loktak floating lake, Neermahal water palace, Unakoti carvings, and Aizawl ridges.' },
    ],
    travelNotes: [
      'Inner Line Permits (ILP) or state entry formalities apply per state rules.',
      'Allow comfortable road transit days across eastern mountain corridors.',
    ],
    image: '/images/destinations/arunachal.jpg',
  },
  {
    slug: 'north-heritage-golden',
    id: 'north-heritage-golden',
    name: 'Delhi, UP, Punjab & Chandigarh',
    stateOrArea: 'DL, UP, PB & CH, India',
    region: 'North India',
    tagline: 'Iconic Mughal heritage, sacred river ghats, Golden Temple, and capital boulevards.',
    overview:
      'India’s flagship cultural and spiritual corridor connects historic New Delhi monuments, Agra’s marble heritage, sacred ghats along the Ganga, and Punjab’s vibrant hospitality.',
    keyPlaces: [
      'New Delhi',
      'Agra',
      'Varanasi',
      'Ayodhya',
      'Prayagraj',
      'Lucknow',
      'Amritsar',
      'Chandigarh',
    ],
    recommendedNiche: 'Inbound Cultural, Pilgrimage & Heritage Specialists',
    bestSeason: 'October – March',
    suggestedDuration: '3 Nights / 4 Days to 6 Nights / 7 Days',
    highlights: [
      { title: 'Delhi & Agra Monuments', detail: 'Red Fort, Qutub Minar, India Gate, Agra Fort, and marble heritage landmarks.' },
      { title: 'Spiritual Ganga Trail', detail: 'Evening Ganga Aarti in Varanasi combined with Ayodhya and Prayagraj circuits.' },
      { title: 'Punjab Hospitality', detail: 'Golden Temple devotion, Jallianwala Bagh, and Wagah border ceremonies in Amritsar.' },
    ],
    travelNotes: [
      'Check monument weekly closing days before finalizing sightseeing schedules.',
      'Combine with Jaipur for India’s classic Golden Triangle route.',
    ],
    image: '/images/destinations/heritage-taj.jpg',
  },
  {
    slug: 'rajasthan-gujarat',
    id: 'rajasthan-gujarat',
    name: 'Rajasthan & Gujarat Heritage & Desert',
    stateOrArea: 'Rajasthan & Gujarat, India',
    region: 'West & Central India',
    tagline: 'Royal palace forts, golden Thar dunes, white salt marshlands, and Asiatic wildlife.',
    overview:
      'From pink palaces in Jaipur and romantic lakes in Udaipur to Jaisalmer desert camps and Gujarat’s Rann of Kutch, Gir wildlife, and Somnath–Dwarka coastal shrines, western India shines bright.',
    keyPlaces: [
      'Jaipur',
      'Udaipur',
      'Jodhpur & Jaisalmer',
      'Pushkar & Ranthambore',
      'Mount Abu',
      'Rann of Kutch',
      'Gir, Somnath & Dwarka',
      'Statue of Unity & Ahmedabad',
    ],
    recommendedNiche: 'Luxury Palace, Desert Camp & Family Tour Operators',
    bestSeason: 'October – March',
    suggestedDuration: '5 Nights / 6 Days to 9 Nights / 10 Days',
    highlights: [
      { title: 'Royal Rajasthan Palaces', detail: 'Amber Fort, City Palace lakes, Mehrangarh Fort, and Sam Sand Dunes camping.' },
      { title: 'Rann of Kutch & Heritage', detail: 'White desert moonlit evenings paired with Ahmedabad pol heritage walks.' },
      { title: 'Saurashtra Wildlife & Temples', detail: 'Gir forest tracks, Somnath coastal shrine, Dwarka, and Statue of Unity.' },
    ],
    travelNotes: [
      'Rann Utsav desert stays and Gir forest permits peak between November and February.',
      'Evening cultural shows complement palace visits well.',
    ],
    image: '/images/destinations/rajasthan.jpg',
  },
  {
    slug: 'goa-maharashtra',
    id: 'goa-maharashtra',
    name: 'Goa, Konkan & Maharashtra',
    stateOrArea: 'Goa, MH & Daman/Diu, India',
    region: 'West & Central India',
    tagline: 'Sunlit coastal beaches, heritage forts, misty Sahyadri hills, and UNESCO caves.',
    overview:
      'Pair vibrant North & serene South Goa beach resorts with Mumbai’s coastal skyline, Lonavala and Mahabaleshwar monsoon plateaus, Konkan coasts, and ancient Ajanta & Ellora rock monuments.',
    keyPlaces: [
      'North & South Goa',
      'Mumbai',
      'Lonavala & Khandala',
      'Mahabaleshwar',
      'Ajanta & Ellora',
      'Shirdi & Pune',
      'Konkan Coast & Diu',
    ],
    recommendedNiche: 'Beach Holidays, Weekend & Corporate Offsite Agencies',
    bestSeason: 'October – March (Sahyadri hills popular in monsoon too)',
    suggestedDuration: '3 Nights / 4 Days to 6 Nights / 7 Days',
    highlights: [
      { title: 'Goa Beaches & Old Churches', detail: 'Calangute/Baga lively shores, Old Goa heritage basilicas, and peaceful South Goa bays.' },
      { title: 'Sahyadri Hills & Caves', detail: 'Strawberry valleys in Mahabaleshwar paired with Aurangabad’s Ajanta & Ellora caves.' },
      { title: 'Mumbai & Konkan Trails', detail: 'Gateway of India, Marine Drive, coastal drives, and Daman/Diu sea forts.' },
    ],
    travelNotes: [
      'Beach shacks and water activities follow coastal weather seasons.',
      'Great region for 3-night weekend group quotes.',
    ],
    image: '/images/destinations/goa.jpg',
  },
  {
    slug: 'kerala-karnataka',
    id: 'kerala-karnataka',
    name: 'Kerala & Karnataka',
    stateOrArea: 'Kerala & Karnataka, India',
    region: 'South India',
    tagline: 'Backwater houseboats, emerald tea hills, coffee estates, royal palaces, and stone ruins.',
    overview:
      'God’s Own Country meets Karnataka’s misty coffee highlands and UNESCO stone architecture — giving honeymooners and families effortless backwater cruises, wildlife reserves, and calm coastlines.',
    keyPlaces: [
      'Munnar',
      'Alleppey Backwaters',
      'Thekkady',
      'Kochi & Kovalam',
      'Wayanad',
      'Coorg (Kodagu)',
      'Mysuru',
      'Hampi & Gokarna',
      'Chikmagalur',
    ],
    recommendedNiche: 'Honeymoon, Ayurveda Wellness & South Leisure Operators',
    bestSeason: 'September – March',
    suggestedDuration: '5 Nights / 6 Days to 8 Nights / 9 Days',
    highlights: [
      { title: 'Munnar Tea & Alleppey Lagoons', detail: 'Eravikulam rolling hills, Periyar spice forests, and private backwater houseboats.' },
      { title: 'Coorg, Chikmagalur & Mysuru', detail: 'Coffee estate homestays combined with regal Mysuru Palace heritage.' },
      { title: 'Hampi Ruins & Gokarna Coast', detail: 'UNESCO boulder-strewn Vijayanagara temples paired with serene beaches.' },
    ],
    travelNotes: [
      'Houseboat check-in and cruise timings vary by Alleppey/Kumarakom operators.',
      'Monsoon Ayurveda packages attract wellness travellers from June to August.',
    ],
    image: '/images/destinations/kerala.jpg',
  },
  {
    slug: 'tamilnadu-south',
    id: 'tamilnadu-south',
    name: 'Tamil Nadu, Puducherry, AP & Telangana',
    stateOrArea: 'TN, PY, AP & TS, India',
    region: 'South India',
    tagline: 'Nilgiri hill stations, French coastal promenades, grand temples, and misty Eastern Ghats.',
    overview:
      'Covering Ooty’s misty toy-train hills, Kodaikanal lakes, French quarters in Puducherry, Madurai–Rameswaram–Kanyakumari temple coasts, Hyderabad heritage, and Araku Valley plateaus.',
    keyPlaces: [
      'Ooty & Coonoor',
      'Kodaikanal',
      'Puducherry',
      'Madurai & Rameswaram',
      'Kanyakumari',
      'Chennai & Mahabalipuram',
      'Hyderabad',
      'Araku Valley & Tirupati',
    ],
    recommendedNiche: 'Family Hill Circuits, Cultural & Temple Agencies',
    bestSeason: 'October – March (Hills March – June & Sept – Nov)',
    suggestedDuration: '4 Nights / 5 Days to 7 Nights / 8 Days',
    highlights: [
      { title: 'Nilgiri & Kodai Hills', detail: 'Botanical gardens, Doddabetta peaks, Kodai Lake cycling, and misty pine forests.' },
      { title: 'Coastal & Temple Heritage', detail: 'Mahabalipuram shore carvings, French Pondicherry cafés, Madurai, and Kanyakumari.' },
      { title: 'Hyderabad & Araku Valley', detail: 'Charminar & Ramoji heritage paired with Eastern Ghats coffee valleys near Vizag.' },
    ],
    travelNotes: [
      'Check dress codes and temple darshan slot rules in advance.',
      'Ooty–Coorg–Mysuru forms a high-demand interstate circuit.',
    ],
    image: '/images/destinations/tiger-hill.jpg',
  },
  {
    slug: 'east-central-heartland',
    id: 'east-central-heartland',
    name: 'Odisha, Bihar, Jharkhand, MP & Chhattisgarh',
    stateOrArea: 'OD, BR, JH, MP & CG, India',
    region: 'West & Central India',
    tagline: 'Sacred coastal shrines, Buddhist heritage trails, tiger safaris, and dramatic waterfalls.',
    overview:
      'India’s vibrant central and eastern heartland pairs Konark and Puri coastal heritage with Bodh Gaya Buddhist circuits, Ranchi–Netarhat waterfalls, Madhya Pradesh tiger reserves, and Bastar’s Chitrakote Falls.',
    keyPlaces: [
      'Puri, Konark & Chilika',
      'Bodh Gaya & Nalanda',
      'Ranchi & Netarhat',
      'Khajuraho',
      'Bandhavgarh & Kanha',
      'Pachmarhi & Ujjain',
      'Bastar & Chitrakote Falls',
    ],
    recommendedNiche: 'Buddhist Trail, Wildlife Safari & Heartland Pilgrimage Agencies',
    bestSeason: 'October – March',
    suggestedDuration: '4 Nights / 5 Days to 7 Nights / 8 Days',
    highlights: [
      { title: 'Odisha Golden Coast', detail: 'Puri Jagannath heritage, Konark Sun Temple architecture, and Chilika lagoon.' },
      { title: 'MP Tiger & Stone Marvels', detail: 'Khajuraho sculptures, Pachmarhi green hills, and Bandhavgarh/Kanha forest zones.' },
      { title: 'Bihar, Jharkhand & Bastar', detail: 'Bodh Gaya serenity, Netarhat pine sunsets, and wide Chitrakote waterfalls.' },
    ],
    travelNotes: [
      'National park core zones close seasonally during monsoon months.',
      'Pre-book safari entries directly through authorized park portals.',
    ],
    image: '/images/destinations/heritage-taj.jpg',
  },
  {
    slug: 'andaman-lakshadweep',
    id: 'indian-islands',
    name: 'Andaman & Nicobar & Lakshadweep',
    stateOrArea: 'Island Territories, India',
    region: 'Islands',
    tagline: 'Coral lagoons, turquoise bays, island ferry circuits, and pristine beaches.',
    overview:
      'India’s two tropical island archipelagos offer powder-soft beaches, glass-bottom coral views, historic Cellular Jail visits in Port Blair, and quiet lagoon retreats across Havelock, Neil, and Agatti.',
    keyPlaces: [
      'Port Blair',
      'Havelock Island (Swaraj Dweep)',
      'Neil Island (Shaheed Dweep)',
      'Baratang & Ross Island',
      'Agatti Island',
      'Bangaram Atoll',
    ],
    recommendedNiche: 'Honeymoon, Scuba & Luxury Island Package Agencies',
    bestSeason: 'October – May',
    suggestedDuration: '4 Nights / 5 Days to 6 Nights / 7 Days',
    highlights: [
      { title: 'Port Blair Heritage', detail: 'Cellular Jail evening sound-and-light experience and Corbyn’s Cove waterfront.' },
      { title: 'Havelock & Neil Bays', detail: 'Radhanagar Beach sunsets, Elephant Beach reef activities, and Bharatpur coast.' },
      { title: 'Lakshadweep Atolls', detail: 'Turquoise lagoon stays around Agatti, Bangaram, and Kadmat coral islands.' },
    ],
    travelNotes: [
      'Inter-island ferry schedules depend on daily sea and weather conditions.',
      'Entry permits for restricted islands apply as per administration guidelines.',
    ],
    image: '/images/destinations/andaman.jpg',
  },
];

export function getCircuitBySlug(slug: string): DestinationCircuit | undefined {
  return DESTINATIONS_CATALOG.find((c) => c.slug === slug);
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: LandingFaqItem[] = [
  {
    question: 'What is Super Tourist Place & Super Travel Agency CRM?',
    answer:
      'Super Tourist Place (“Discover More. Travel Better.”) is the public Pan-India destination showcase and onboarding portal powered by Super Travel Agency CRM, founded by Tafazzul Aman. Travel agencies log in or register here to manage inquiries, calculate transparent tour pricing, and generate branded A4 PDF quotes.',
  },
  {
    question: 'Which tourist destinations in India are covered on Super Tourist Place?',
    answer:
      'The platform covers destinations across all regions of India — Sikkim, Darjeeling & Kalimpong, Kashmir & Ladakh, Himachal Pradesh, Uttarakhand, Meghalaya, Arunachal Pradesh, Assam, Nagaland, Manipur, Tripura, Mizoram, Delhi, Uttar Pradesh, Punjab, Rajasthan, Gujarat, Goa, Maharashtra, Kerala, Tamil Nadu, Puducherry, Karnataka, Andhra Pradesh, Telangana, Odisha, Bihar, Jharkhand, Madhya Pradesh, Chhattisgarh, Andaman & Nicobar Islands, and Lakshadweep.',
  },
  {
    question: 'How does client data and Google Drive storage work for registered travel companies?',
    answer:
      'When an independent Indian travel company registers on Super Travel Agency, it verifies its business email and phone via OTP and awaits Super Admin approval. Once approved, only the company listing profile stays centrally while the agency connects its own Google Drive / workspace so client records, quotations, and Excel exports stay under the agency’s own control.',
  },
  {
    question: 'Are generated PDF quotations stored permanently on platform servers?',
    answer:
      'No. Super Travel Agency generates crisp A4 branded quotation PDFs directly inside the browser (using jsPDF) with destination photos, hotel/vehicle rate breakdowns, and editable day-wise itineraries. You can edit, download, and share directly on WhatsApp without storing PDFs on any server.',
  },
  {
    question: 'What is included in the 1-Month Free Trial & what are the Monthly and Yearly prices?',
    answer:
      'Every verified travel agency starts with a 1-Month Free Trial (30 days full access to pricing, branded A4 PDFs, all India destinations, staff accounts, and Excel/Google Drive exports). After the free month, agencies can choose the Monthly Plan at ₹2,000/month or the Yearly Plan at just ₹6,000/year.',
  },
  {
    question: 'Can agencies install Super Travel Agency as an app or run it in Chrome?',
    answer:
      'Yes. It runs smoothly inside Google Chrome and supports Progressive Web App (PWA) installation on desktop and Android so travel teams can launch it like a dedicated app.',
  },
];
