import type { Destination } from '../types';

interface SeedDestinationInput {
  id: string;
  name: string;
  state_or_area: string;
  region: Destination['region'];
  description: string;
  attractions: string[];
  recommended_duration: string;
  best_season: string;
  suggested_itinerary: Array<{
    dayTitle: string;
    summary: string;
    activities: string[];
  }>;
  seasonal_advisory?: string;
}

const RAW_SEED_DESTINATIONS: SeedDestinationInput[] = [
  // SIKKIM
  {
    id: 'dest-sikkim-gangtok',
    name: 'Gangtok',
    state_or_area: 'Sikkim',
    region: 'East India',
    description:
      'Capital of Sikkim, known for mountain views, monasteries, MG Marg promenade, and as the base hub for East & North Sikkim excursions.',
    attractions: [
      'MG Marg',
      'Tsomgo (Changu) Lake Day Trip',
      'Baba Mandir',
      'Nathula Pass (Permit)',
      'Rumtek Monastery',
      'Tashi View Point',
      'Ganesh Tok',
      'Hanuman Tok',
      'Banjhakri Falls',
      'Do Drul Chorten & Tibetology',
      'Gangtok Ropeway',
    ],
    recommended_duration: '2-3 Nights',
    best_season: 'March to May & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Arrival & MG Marg Evening',
        summary: 'Arrive at NJP / Bagdogra and transfer to Gangtok. Evening leisure walk at MG Marg.',
        activities: ['Hotel check-in', 'MG Marg'],
      },
      {
        dayTitle: 'Gangtok Local Sightseeing',
        summary: 'Full-day local sightseeing covering viewpoints, monasteries, and waterfalls.',
        activities: ['Tashi View Point', 'Ganesh Tok', 'Hanuman Tok', 'Do Drul Chorten & Tibetology', 'Banjhakri Falls'],
      },
    ],
    seasonal_advisory: 'Monsoon (July-August) may see occasional highway delays; winter brings crisp snow on excursions.',
  },
  {
    id: 'dest-sikkim-pelling',
    name: 'Pelling',
    state_or_area: 'Sikkim',
    region: 'East India',
    description:
      'West Sikkim hill town renowned for close panoramic views of Mt. Kanchenjunga, Glass Skywalk, waterfalls, and ancient monasteries.',
    attractions: [
      'Chenrezig Statue & Glass Skywalk',
      'Pemayangtse Monastery',
      'Rabdentse Ruins',
      'Khecheopalri Lake',
      'Kanchenjunga Falls',
      'Rimbi Waterfall',
      'Singshore Bridge',
      'Darap Village',
    ],
    recommended_duration: '2 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Transfer to Pelling',
        summary: 'Scenic drive to Pelling via South/West Sikkim valleys; evening leisure.',
        activities: ['Hotel check-in', 'Kanchenjunga Sunset View'],
      },
      {
        dayTitle: 'Pelling Full-Day Sightseeing',
        summary: 'Visit Glass Skywalk, Pemayangtse Monastery, Rabdentse Ruins, Khecheopalri Lake, and waterfalls.',
        activities: ['Chenrezig Statue & Glass Skywalk', 'Pemayangtse Monastery', 'Rabdentse Ruins', 'Khecheopalri Lake', 'Kanchenjunga Falls'],
      },
    ],
    seasonal_advisory: 'Clear Kanchenjunga views are best in autumn and spring; monsoon often brings mist.',
  },
  {
    id: 'dest-sikkim-tsomgo',
    name: 'Tsomgo Lake',
    state_or_area: 'Sikkim',
    region: 'East India',
    description:
      'Glacial high-altitude alpine lake (Changu Lake) on the Gangtok-Nathula corridor surrounded by steep snow ridges.',
    attractions: [
      'Tsomgo (Changu) Lake',
      'Yak Rides (Seasonal)',
      'Snow Viewpoints',
      'Kyongnosla Alpine Sanctuary',
    ],
    recommended_duration: 'Day Excursion from Gangtok',
    best_season: 'March to May & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Tsomgo Lake Excursion',
        summary: 'Morning departure from Gangtok to Tsomgo Lake, subject to Protected Area Permit and weather.',
        activities: ['Tsomgo (Changu) Lake', 'Snow Viewpoints'],
      },
    ],
    seasonal_advisory: 'Requires valid Protected Area Permit & Indian photo ID / passport photos per local rules.',
  },
  {
    id: 'dest-sikkim-baba-mandir',
    name: 'Baba Mandir',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'High-altitude shrine dedicated to Baba Harbhajan Singh, combined with the Tsomgo Lake day excursion.',
    attractions: ['New Baba Harbhajan Singh Mandir', 'Scenic High-Altitude Ridge'],
    recommended_duration: 'Combined Excursion',
    best_season: 'March to May & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Tsomgo Lake & Baba Mandir Excursion',
        summary: 'Excursion to Tsomgo Lake followed by Baba Mandir, subject to permit and weather.',
        activities: ['Tsomgo (Changu) Lake', 'New Baba Harbhajan Singh Mandir'],
      },
    ],
  },
  {
    id: 'dest-sikkim-nathula',
    name: 'Nathula Pass',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Historic mountain pass on the Indo-China border along the Old Silk Route, visited from Gangtok.',
    attractions: ['Indo-China Border Gate', 'Border Exhibition Centre', 'Himalayan Panorama'],
    recommended_duration: 'Add-on Day Excursion',
    best_season: 'April to June & October to November',
    suggested_itinerary: [
      {
        dayTitle: 'Tsomgo Lake, Baba Mandir & Nathula Pass',
        summary: 'Full-day permitted border excursion from Gangtok (open on designated days for Indian nationals).',
        activities: ['Indo-China Border Gate', 'Border Exhibition Centre'],
      },
    ],
    seasonal_advisory: 'Open only to Indian nationals on designated days with advance Army permit.',
  },
  {
    id: 'dest-sikkim-lachen',
    name: 'Lachen',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Quiet mountain village in North Sikkim serving as the overnight base for Gurudongmar Lake.',
    attractions: ['Lachen Monastery', 'Thangu Valley', 'Chopta Valley', 'Gurudongmar Lake Transit'],
    recommended_duration: '1 Night',
    best_season: 'March to June & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Gangtok to Lachen',
        summary: 'Drive from Gangtok to Lachen via scenic Seven Sisters & Naga waterfalls; early evening rest.',
        activities: ['Lachen Monastery', 'Mountain Village Walks'],
      },
    ],
    seasonal_advisory: 'Requires North Sikkim Protected Area Permit.',
  },
  {
    id: 'dest-sikkim-lachung',
    name: 'Lachung',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Picturesque riverside valley town in North Sikkim, gateway to Yumthang Valley and Zero Point.',
    attractions: ['Lachung Monastery', 'Bhima Falls', 'Naga Falls', 'Yumthang Valley Excursion', 'Zero Point (Optional)'],
    recommended_duration: '1-2 Nights',
    best_season: 'March to June & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Transfer to Lachung',
        summary: 'Scenic drive through North Sikkim valleys with waterfall stops en route to Lachung.',
        activities: ['Naga Falls', 'Bhima Falls', 'Lachung Monastery'],
      },
    ],
    seasonal_advisory: 'Requires North Sikkim Protected Area Permit; Zero Point subject to snow clearance.',
  },
  {
    id: 'dest-sikkim-yumthang',
    name: 'Yumthang Valley',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Valley of Flowers of Sikkim, famous for spring rhododendrons, alpine meadows, hot springs, and snow views.',
    attractions: ['Shingba Rhododendron Sanctuary', 'Yumthang River & Meadows', 'Hot Springs', 'Zero Point (Yumesamdong)'],
    recommended_duration: 'Half-Day from Lachung',
    best_season: 'March to June & Nov to Dec',
    suggested_itinerary: [
      {
        dayTitle: 'Yumthang Valley & Zero Point Excursion',
        summary: 'Morning excursion from Lachung to Yumthang Valley and Hot Springs; optional Zero Point add-on.',
        activities: ['Shingba Rhododendron Sanctuary', 'Yumthang River & Meadows', 'Hot Springs'],
      },
    ],
  },
  {
    id: 'dest-sikkim-gurudongmar',
    name: 'Gurudongmar Lake',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'One of the highest alpine lakes in India, situated in North Sikkim beyond Thangu Valley.',
    attractions: ['Gurudongmar Lake', 'Thangu Valley', 'Chopta Valley'],
    recommended_duration: 'Morning Excursion from Lachen',
    best_season: 'April to June & October to November',
    suggested_itinerary: [
      {
        dayTitle: 'Gurudongmar Lake & Transfer to Lachung',
        summary: 'Early morning excursion from Lachen to Gurudongmar Lake, returning for onward drive to Lachung.',
        activities: ['Thangu Valley', 'Gurudongmar Lake'],
      },
    ],
    seasonal_advisory: 'Extreme high altitude; verify age/medical advisories and Army clearance.',
  },
  {
    id: 'dest-sikkim-ravangla',
    name: 'Ravangla',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Peaceful South Sikkim town famous for Buddha Park (Tathagata Tsal) and panoramic Himalayan views.',
    attractions: ['Buddha Park (Tathagata Tsal)', 'Ralang Monastery', 'Temi Tea Garden', 'Rayong Sunrise View Point'],
    recommended_duration: '1 Night or En-Route Stop',
    best_season: 'March to May & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Ravangla Buddha Park & Tea Garden',
        summary: 'Visit Buddha Park, Ralang Monastery, and nearby Temi Tea Estate.',
        activities: ['Buddha Park (Tathagata Tsal)', 'Ralang Monastery', 'Temi Tea Garden'],
      },
    ],
  },
  {
    id: 'dest-sikkim-namchi',
    name: 'Namchi',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'South Sikkim cultural hub featuring Char Dham (Siddhesvara Dham), Samdruptse Statue, and Rock Garden.',
    attractions: ['Char Dham (Siddhesvara Dham)', 'Samdruptse Statue', 'Namchi Rock Garden', 'Temi Tea Garden'],
    recommended_duration: '1 Night or En-Route Excursion',
    best_season: 'March to June & September to December',
    suggested_itinerary: [
      {
        dayTitle: 'Namchi Char Dham & Samdruptse',
        summary: 'Explore Char Dham pilgrimage complex, Samdruptse Hill, and Temi Tea Garden.',
        activities: ['Char Dham (Siddhesvara Dham)', 'Samdruptse Statue', 'Temi Tea Garden'],
      },
    ],
  },
  {
    id: 'dest-sikkim-zuluk',
    name: 'Zuluk (Old Silk Route)',
    state_or_area: 'Sikkim',
    region: 'East India',
    description: 'Scenic Old Silk Route hamlet in East Sikkim famous for 32-hairpin zigzag loops and sunrise views.',
    attractions: ['Thambi View Point (Zigzag Loops)', 'Lungthung', 'Gnathang Valley', 'Tuklakhang', 'Kupup Lake'],
    recommended_duration: '1-2 Nights',
    best_season: 'March to May & September to November',
    suggested_itinerary: [
      {
        dayTitle: 'Zuluk Silk Route & Thambi Sunrise',
        summary: 'Drive the iconic zigzag mountain loops to Thambi View Point, Gnathang Valley, and Kupup Lake.',
        activities: ['Thambi View Point (Zigzag Loops)', 'Gnathang Valley', 'Kupup Lake'],
      },
    ],
  },

  // WEST BENGAL (DARJEELING, KALIMPONG & DOOARS)
  {
    id: 'dest-darj-town',
    name: 'Darjeeling',
    state_or_area: 'Darjeeling & Kalimpong',
    region: 'East India',
    description: 'Queen of the Hills in West Bengal, famed for Tiger Hill sunrise, Toy Train, tea estates, and Mall Road.',
    attractions: [
      'Tiger Hill Sunrise',
      'Batasia Loop & War Memorial',
      'Ghoom Monastery',
      'Himalayan Mountaineering Institute & Zoo',
      'Happy Valley Tea Estate',
      'Toy Train Joy Ride',
      'Japanese Peace Pagoda',
      'Rock Garden & Ganga Maya Park',
      'Chowrasta Mall Road',
    ],
    recommended_duration: '2-3 Nights',
    best_season: 'March to May & October to December',
    suggested_itinerary: [
      {
        dayTitle: 'Darjeeling Arrival & Mall Road',
        summary: 'Transfer to Darjeeling and evening stroll around Chowrasta & Mall Road.',
        activities: ['Chowrasta Mall Road'],
      },
      {
        dayTitle: 'Tiger Hill Sunrise & 7-Point Tour',
        summary: 'Early morning Tiger Hill sunrise, Batasia Loop, Ghoom Monastery, HMI & Zoo, Peace Pagoda, and Tea Estate.',
        activities: ['Tiger Hill Sunrise', 'Batasia Loop & War Memorial', 'Ghoom Monastery', 'Himalayan Mountaineering Institute & Zoo', 'Happy Valley Tea Estate'],
      },
    ],
  },
  {
    id: 'dest-darj-kalimpong',
    name: 'Kalimpong',
    state_or_area: 'Darjeeling & Kalimpong',
    region: 'East India',
    description: 'Milder hill town overlooking the Teesta valley, famous for Deolo Hill, Durpin Monastery, and nurseries.',
    attractions: ['Deolo Hill & Science Centre', 'Durpin Dara Monastery', 'Pine View Cactus Nursery', 'Morgan House', 'Mangal Dham'],
    recommended_duration: '1-2 Nights',
    best_season: 'Year-round (Best Oct-May)',
    suggested_itinerary: [
      {
        dayTitle: 'Kalimpong Local Sightseeing',
        summary: 'Visit Deolo Hill, Durpin Monastery, flower nurseries, and Mangal Dham.',
        activities: ['Deolo Hill & Science Centre', 'Durpin Dara Monastery', 'Pine View Cactus Nursery', 'Mangal Dham'],
      },
    ],
  },
  {
    id: 'dest-darj-mirik',
    name: 'Mirik & Offbeat (Lamahatta/Tinchuley)',
    state_or_area: 'Darjeeling & Kalimpong',
    region: 'East India',
    description: 'Serene lakeside Mirik and quiet eco-villages Lamahatta, Takdah & Tinchuley near Darjeeling.',
    attractions: ['Sumendu Lake (Mirik)', 'Gopaldhara Tea Estate', 'Simana Viewpoint', 'Lamahatta Eco Park', 'Tinchuley Sunrise Point', 'Takdah Orchid Centre'],
    recommended_duration: '1-2 Nights or Day Trip',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Mirik Lake & Tea Valley Tour',
        summary: 'Explore Sumendu Lake, Simana Indo-Nepal Viewpoint, and Lamahatta pine forests.',
        activities: ['Sumendu Lake (Mirik)', 'Simana Viewpoint', 'Lamahatta Eco Park'],
      },
    ],
  },
  {
    id: 'dest-wb-dooars',
    name: 'Dooars (Lataguri & Jaldapara)',
    state_or_area: 'West Bengal',
    region: 'East India',
    description: 'Lush North Bengal forest corridor famed for Gorumara & Jaldapara wildlife safaris, Samsing, and Suntalekhola.',
    attractions: ['Gorumara National Park', 'Jaldapara Wildlife Sanctuary', 'Samsing & Suntalekhola', 'Murti River', 'Jayanti & Buxa'],
    recommended_duration: '2-3 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Dooars Jungle Safari & Foothills',
        summary: 'Wildlife safari in Gorumara/Jaldapara and excursion to Samsing & Suntalekhola.',
        activities: ['Gorumara National Park', 'Samsing & Suntalekhola', 'Murti River'],
      },
    ],
  },
  {
    id: 'dest-wb-sundarbans-digha',
    name: 'Sundarbans & Digha / Mandarmani',
    state_or_area: 'West Bengal',
    region: 'East India',
    description: 'Mangrove delta boat safaris and popular coastal getaways along the Bay of Bengal.',
    attractions: ['Sundarbans Mangrove Boat Safari', 'Sajnekhali Watchtower', 'Digha Sea Beach', 'Mandarmani Coast'],
    recommended_duration: '2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Sundarbans Mangrove Safari',
        summary: 'Guided boat safari across tidal creeks and wildlife watchtowers.',
        activities: ['Sundarbans Mangrove Boat Safari', 'Sajnekhali Watchtower'],
      },
    ],
  },

  // NORTH INDIA
  {
    id: 'dest-hp-shimla',
    name: 'Shimla & Kufri',
    state_or_area: 'Himachal Pradesh',
    region: 'North India',
    description: 'Colonial hill capital of Himachal famous for The Ridge, Mall Road, Jakhoo Temple, and Kufri.',
    attractions: ['The Ridge & Christ Church', 'Mall Road', 'Jakhoo Temple', 'Kufri Fun World', 'Green Valley', 'Viceregal Lodge'],
    recommended_duration: '2-3 Nights',
    best_season: 'March to June & Oct to Feb',
    suggested_itinerary: [
      {
        dayTitle: 'Shimla Mall Road & Kufri',
        summary: 'Explore Kufri viewpoints, Green Valley, Jakhoo Temple, and evening stroll at The Ridge.',
        activities: ['Kufri Fun World', 'The Ridge & Christ Church', 'Mall Road', 'Jakhoo Temple'],
      },
    ],
  },
  {
    id: 'dest-hp-manali',
    name: 'Manali, Solang & Atal Tunnel',
    state_or_area: 'Himachal Pradesh',
    region: 'North India',
    description: 'Himalayan adventure valley famed for Solang Valley, Atal Tunnel, Hadimba Temple, and Old Manali.',
    attractions: ['Hadimba Devi Temple', 'Solang Valley', 'Atal Tunnel & Sissu', 'Rohtang Pass (Permit)', 'Vashisht Hot Springs', 'Old Manali', 'Jogini Falls'],
    recommended_duration: '3-4 Nights',
    best_season: 'March to June & Oct to Feb',
    suggested_itinerary: [
      {
        dayTitle: 'Manali Local Sightseeing',
        summary: 'Visit Hadimba Temple, Vashisht Hot Springs, and Old Manali cafes.',
        activities: ['Hadimba Devi Temple', 'Vashisht Hot Springs', 'Old Manali'],
      },
      {
        dayTitle: 'Solang Valley & Atal Tunnel',
        summary: 'Full-day snow & valley adventure excursion to Solang Valley and Atal Tunnel towards Sissu.',
        activities: ['Solang Valley', 'Atal Tunnel & Sissu'],
      },
    ],
  },
  {
    id: 'dest-hp-dharamshala',
    name: 'Dharamshala & McLeod Ganj',
    state_or_area: 'Himachal Pradesh',
    region: 'North India',
    description: 'Home to Tibetan heritage, Dalai Lama Temple, Bhagsu Waterfall, and Dhauladhar peaks.',
    attractions: ['Dalai Lama Temple', 'Bhagsu Nag Waterfall', 'Naddi View Point', 'HPCA Cricket Stadium', 'Dal Lake'],
    recommended_duration: '2 Nights',
    best_season: 'March to June & Sep to Dec',
    suggested_itinerary: [
      {
        dayTitle: 'Dharamshala & McLeod Ganj Tour',
        summary: 'Visit Dalai Lama Temple, Bhagsu Waterfall, Naddi viewpoint, and HPCA Stadium.',
        activities: ['Dalai Lama Temple', 'Bhagsu Nag Waterfall', 'Naddi View Point', 'HPCA Cricket Stadium'],
      },
    ],
  },
  {
    id: 'dest-hp-dalhousie',
    name: 'Dalhousie & Khajjiar',
    state_or_area: 'Himachal Pradesh',
    region: 'North India',
    description: 'Pine-clad colonial hill town paired with Khajjiar meadow (Mini Switzerland of India).',
    attractions: ['Khajjiar Lake & Meadow', 'Kalatop Wildlife Sanctuary', 'Dainkund Peak', 'Panchpula', 'Subhash Baoli'],
    recommended_duration: '2 Nights',
    best_season: 'March to June & Sep to Dec',
    suggested_itinerary: [
      {
        dayTitle: 'Khajjiar Meadow & Dalhousie',
        summary: 'Excursion to Khajjiar meadow, Kalatop reserve, and Dainkund Peak.',
        activities: ['Khajjiar Lake & Meadow', 'Kalatop Wildlife Sanctuary', 'Dainkund Peak'],
      },
    ],
  },
  {
    id: 'dest-hp-spiti',
    name: 'Spiti Valley (Kaza & Chandratal)',
    state_or_area: 'Himachal Pradesh',
    region: 'North India',
    description: 'High-altitude cold desert valley famous for Key Monastery, Chicham Bridge, and Chandratal Lake.',
    attractions: ['Key Monastery', 'Chicham Bridge', 'Tabo Monastery', 'Langza, Hikkim & Komic', 'Chandratal Lake'],
    recommended_duration: '5-7 Nights',
    best_season: 'May to October',
    suggested_itinerary: [
      {
        dayTitle: 'Kaza Monasteries & High Villages',
        summary: 'Visit Key Monastery, Chicham Bridge, Hikkim World Highest Post Office, and Komic.',
        activities: ['Key Monastery', 'Chicham Bridge', 'Langza, Hikkim & Komic'],
      },
    ],
  },
  {
    id: 'dest-uk-nainital',
    name: 'Nainital & Bhimtal',
    state_or_area: 'Uttarakhand',
    region: 'North India',
    description: 'Scenic Kumaon lake town famed for Naini Lake boating, Snow View Point, and Bhimtal.',
    attractions: ['Naini Lake Boating', 'Naina Devi Temple', 'Snow View Point', 'Tiffin Top', 'Mall Road', 'Bhimtal & Naukuchiatal'],
    recommended_duration: '2-3 Nights',
    best_season: 'March to June & Oct to Dec',
    suggested_itinerary: [
      {
        dayTitle: 'Nainital Lake Tour & Bhimtal',
        summary: 'Enjoy Naini Lake boating, Naina Devi Temple, Snow View Point, and Bhimtal-Naukuchiatal.',
        activities: ['Naini Lake Boating', 'Naina Devi Temple', 'Snow View Point', 'Bhimtal & Naukuchiatal'],
      },
    ],
  },
  {
    id: 'dest-uk-mussoorie',
    name: 'Mussoorie & Landour',
    state_or_area: 'Uttarakhand',
    region: 'North India',
    description: 'Queen of the Hills in Garhwal offering Kempty Falls, Gun Hill ropeway, and serene Landour walks.',
    attractions: ['Kempty Falls', 'Gun Hill Ropeway', "Camel's Back Road", 'Company Garden', 'Lal Tibba (Landour)'],
    recommended_duration: '2 Nights',
    best_season: 'March to June & Sep to Dec',
    suggested_itinerary: [
      {
        dayTitle: 'Mussoorie & Landour Sightseeing',
        summary: 'Visit Kempty Falls, Gun Hill, Company Garden, and Lal Tibba in Landour.',
        activities: ['Kempty Falls', 'Gun Hill Ropeway', 'Lal Tibba (Landour)'],
      },
    ],
  },
  {
    id: 'dest-uk-rishikesh-haridwar',
    name: 'Rishikesh & Haridwar',
    state_or_area: 'Uttarakhand',
    region: 'North India',
    description: 'Sacred Ganga twin cities known for Ganga Aarti, suspension bridges, and adventure rafting.',
    attractions: ['Har Ki Pauri Ganga Aarti', 'Ram Jhula & Laxman Jhula', 'Triveni Ghat', 'Parmarth Niketan', 'River Rafting (Seasonal)'],
    recommended_duration: '2 Nights',
    best_season: 'September to June',
    suggested_itinerary: [
      {
        dayTitle: 'Haridwar & Rishikesh Ganga Tour',
        summary: 'Visit Har Ki Pauri in Haridwar, Rishikesh Ram Jhula, and evening Ganga Aarti.',
        activities: ['Har Ki Pauri Ganga Aarti', 'Ram Jhula & Laxman Jhula', 'Triveni Ghat'],
      },
    ],
  },
  {
    id: 'dest-uk-corbett',
    name: 'Jim Corbett National Park',
    state_or_area: 'Uttarakhand',
    region: 'North India',
    description: "India's oldest tiger reserve known for jeep safaris, Garjiya Temple, and riverine wildlife.",
    attractions: ['Bijrani / Jhirna / Dhikala Jeep Safari', 'Garjiya Devi Temple', 'Corbett Museum', 'Kosi Riverbank'],
    recommended_duration: '2 Nights',
    best_season: 'November to June',
    suggested_itinerary: [
      {
        dayTitle: 'Jim Corbett Jungle Safari',
        summary: 'Early morning permitted zone jeep safari followed by Garjiya Devi Temple visit.',
        activities: ['Bijrani / Jhirna / Dhikala Jeep Safari', 'Garjiya Devi Temple'],
      },
    ],
  },
  {
    id: 'dest-uk-auli',
    name: 'Auli & Joshimath',
    state_or_area: 'Uttarakhand',
    region: 'North India',
    description: 'Alpine ski meadow offering panoramic Nanda Devi peaks, Joshimath ropeway, and Gurso Bugyal.',
    attractions: ['Auli Artificial Lake', 'Gurso Bugyal', 'Joshimath Ropeway', 'Narsingh Temple'],
    recommended_duration: '2 Nights',
    best_season: 'Dec to March (Snow) & Apr to June',
    suggested_itinerary: [
      {
        dayTitle: 'Auli Ropeway & Meadow Tour',
        summary: 'Take the Joshimath ropeway to Auli slopes, artificial lake, and Gurso Bugyal.',
        activities: ['Joshimath Ropeway', 'Auli Artificial Lake', 'Gurso Bugyal'],
      },
    ],
  },
  {
    id: 'dest-jk-srinagar',
    name: 'Srinagar',
    state_or_area: 'Jammu & Kashmir',
    region: 'North India',
    description: 'Summer capital of Kashmir famed for Dal Lake houseboats, Shikara rides, and Mughal Gardens.',
    attractions: ['Dal Lake Shikara Ride', 'Houseboat Stay', 'Nishat & Shalimar Bagh', 'Chashme Shahi', 'Shankaracharya Temple', 'Hazratbal Shrine'],
    recommended_duration: '2-3 Nights',
    best_season: 'March to October (Snow Dec-Feb)',
    suggested_itinerary: [
      {
        dayTitle: 'Srinagar Mughal Gardens & Shikara',
        summary: 'Tour Nishat & Shalimar Mughal Gardens, Shankaracharya Temple, and Dal Lake Shikara.',
        activities: ['Dal Lake Shikara Ride', 'Nishat & Shalimar Bagh', 'Shankaracharya Temple'],
      },
    ],
  },
  {
    id: 'dest-jk-gulmarg',
    name: 'Gulmarg',
    state_or_area: 'Jammu & Kashmir',
    region: 'North India',
    description: 'Meadow of Flowers famous for the Gulmarg Gondola cable car and Apharwat snow slopes.',
    attractions: ['Gulmarg Gondola (Phase 1 & 2)', 'Apharwat Peak', 'Strawberry Valley', "St. Mary's Church"],
    recommended_duration: '1-2 Nights or Day Trip',
    best_season: 'Year-round',
    suggested_itinerary: [
      {
        dayTitle: 'Gulmarg Gondola Excursion',
        summary: 'Take the Gulmarg Gondola ride and enjoy Apharwat snow views or green meadows.',
        activities: ['Gulmarg Gondola (Phase 1 & 2)', 'Apharwat Peak'],
      },
    ],
  },
  {
    id: 'dest-jk-pahalgam',
    name: 'Pahalgam',
    state_or_area: 'Jammu & Kashmir',
    region: 'North India',
    description: 'Pine-forested Lidder river valley featuring Betaab Valley, Aru Valley, and Chandanwari.',
    attractions: ['Betaab Valley', 'Aru Valley', 'Chandanwari', 'Baisaran (Mini Switzerland)', 'Lidder River'],
    recommended_duration: '1-2 Nights',
    best_season: 'March to November',
    suggested_itinerary: [
      {
        dayTitle: 'Pahalgam ABC Valley Tour',
        summary: 'Explore Aru Valley, Betaab Valley, and Chandanwari via local cab.',
        activities: ['Betaab Valley', 'Aru Valley', 'Chandanwari'],
      },
    ],
  },
  {
    id: 'dest-jk-sonamarg',
    name: 'Sonamarg',
    state_or_area: 'Jammu & Kashmir',
    region: 'North India',
    description: 'Meadow of Gold along the Sindh river offering Thajiwas Glacier and Zojila gateway views.',
    attractions: ['Thajiwas Glacier', 'Zero Point (Zojila)', 'Sindh River'],
    recommended_duration: 'Day Trip or 1 Night',
    best_season: 'April to October',
    suggested_itinerary: [
      {
        dayTitle: 'Sonamarg Glacier Excursion',
        summary: 'Drive along Sindh River to Sonamarg and excursion to Thajiwas Glacier.',
        activities: ['Thajiwas Glacier', 'Sindh River'],
      },
    ],
  },
  {
    id: 'dest-la-leh',
    name: 'Leh Ladakh',
    state_or_area: 'Ladakh',
    region: 'North India',
    description: 'High-altitude Himalayan circuit of Shanti Stupa, Magnetic Hill, Sangam, and monasteries.',
    attractions: ['Shanti Stupa', 'Leh Palace', 'Hall of Fame', 'Magnetic Hill', 'Sangam Confluence', 'Thiksey & Hemis Monasteries'],
    recommended_duration: '3 Nights',
    best_season: 'May to September',
    suggested_itinerary: [
      {
        dayTitle: 'Leh Acclimatization & Shanti Stupa',
        summary: 'Arrive in Leh for altitude rest; evening visit to Shanti Stupa and Leh Market.',
        activities: ['Shanti Stupa', 'Leh Palace'],
      },
      {
        dayTitle: 'Sham Valley & Monastery Circuit',
        summary: 'Cover Hall of Fame, Magnetic Hill, Sangam confluence, and Thiksey Monastery.',
        activities: ['Hall of Fame', 'Magnetic Hill', 'Sangam Confluence', 'Thiksey & Hemis Monasteries'],
      },
    ],
  },
  {
    id: 'dest-la-nubra-pangong',
    name: 'Nubra Valley & Pangong Lake',
    state_or_area: 'Ladakh',
    region: 'North India',
    description: 'Trans-Himalayan circuit crossing Khardung La to Hunder sand dunes, Turtuk, and Pangong Tso.',
    attractions: ['Khardung La Pass', 'Diskit Monastery', 'Hunder Sand Dunes', 'Turtuk Village', 'Pangong Tso Lake', 'Chang La Pass'],
    recommended_duration: '2-3 Nights',
    best_season: 'May to September',
    suggested_itinerary: [
      {
        dayTitle: 'Leh to Nubra Valley via Khardung La',
        summary: 'Cross Khardung La to Diskit Monastery and Hunder Sand Dunes.',
        activities: ['Khardung La Pass', 'Diskit Monastery', 'Hunder Sand Dunes'],
      },
      {
        dayTitle: 'Nubra to Pangong Tso Lake',
        summary: 'Drive via Shyok route to crystal-blue Pangong Tso lakefront stay.',
        activities: ['Pangong Tso Lake'],
      },
    ],
  },
  {
    id: 'dest-dl-delhi',
    name: 'New & Old Delhi',
    state_or_area: 'Delhi NCR',
    region: 'North India',
    description: 'National capital blending Mughal heritage, India Gate, Lotus Temple, and Qutub Minar.',
    attractions: ['Red Fort', 'Jama Masjid & Chandni Chowk', 'Qutub Minar', "Humayun's Tomb", 'India Gate', 'Lotus Temple', 'Akshardham Temple'],
    recommended_duration: '1-2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Old & New Delhi Heritage Tour',
        summary: "Cover Qutub Minar, Humayun's Tomb, India Gate, Red Fort, and Lotus Temple.",
        activities: ['Qutub Minar', "Humayun's Tomb", 'India Gate', 'Red Fort', 'Lotus Temple'],
      },
    ],
  },
  {
    id: 'dest-up-agra',
    name: 'Agra (Taj Mahal)',
    state_or_area: 'Uttar Pradesh',
    region: 'North India',
    description: 'Home to the Taj Mahal, Agra Fort, Mehtab Bagh, and Fatehpur Sikri.',
    attractions: ['Taj Mahal', 'Agra Fort', 'Fatehpur Sikri', 'Mehtab Bagh', 'Baby Taj'],
    recommended_duration: '1 Night',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Taj Mahal & Agra Fort Tour',
        summary: 'Sunrise Taj Mahal visit, Agra Fort, and Fatehpur Sikri excursion.',
        activities: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh'],
      },
    ],
  },
  {
    id: 'dest-up-varanasi',
    name: 'Varanasi & Ayodhya',
    state_or_area: 'Uttar Pradesh',
    region: 'North India',
    description: 'Ancient spiritual cities on the Ganga & Saryu featuring Kashi Vishwanath, Ganga Aarti, Sarnath, and Ram Mandir.',
    attractions: ['Kashi Vishwanath Temple', 'Dashashwamedh Ganga Aarti', 'Morning Ganga Boat Ride', 'Sarnath', 'Ram Janmabhoomi Ayodhya'],
    recommended_duration: '2-3 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Varanasi Ghats, Kashi & Sarnath',
        summary: 'Morning Ganga boat ride, Kashi Vishwanath darshan, Sarnath, and evening Ganga Aarti.',
        activities: ['Morning Ganga Boat Ride', 'Kashi Vishwanath Temple', 'Sarnath', 'Dashashwamedh Ganga Aarti'],
      },
    ],
  },
  {
    id: 'dest-pb-amritsar',
    name: 'Amritsar',
    state_or_area: 'Punjab',
    region: 'North India',
    description: 'Cultural heart of Punjab famous for the Golden Temple, Jallianwala Bagh, and Wagah Border.',
    attractions: ['Harmandir Sahib (Golden Temple)', 'Jallianwala Bagh', 'Attari-Wagah Border Ceremony', 'Partition Museum', 'Gobindgarh Fort'],
    recommended_duration: '1-2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Golden Temple & Wagah Border',
        summary: 'Visit Golden Temple, Jallianwala Bagh, Partition Museum, and evening Wagah Border Retreat.',
        activities: ['Harmandir Sahib (Golden Temple)', 'Jallianwala Bagh', 'Attari-Wagah Border Ceremony'],
      },
    ],
  },

  // WEST INDIA
  {
    id: 'dest-rj-jaipur',
    name: 'Jaipur',
    state_or_area: 'Rajasthan',
    region: 'West India',
    description: 'Pink City of Rajasthan famed for Amber Fort, Hawa Mahal, City Palace, and Jantar Mantar.',
    attractions: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Jal Mahal', 'Nahargarh Fort', 'Chokhi Dhani'],
    recommended_duration: '2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Jaipur Royal Forts & Palaces',
        summary: 'Explore Amber Fort, Jal Mahal, Hawa Mahal, City Palace, and Nahargarh Sunset.',
        activities: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Nahargarh Fort'],
      },
    ],
  },
  {
    id: 'dest-rj-udaipur',
    name: 'Udaipur',
    state_or_area: 'Rajasthan',
    region: 'West India',
    description: 'City of Lakes featuring City Palace, Lake Pichola sunset cruise, and Monsoon Palace.',
    attractions: ['City Palace Udaipur', 'Lake Pichola Boat Ride', 'Jagdish Temple', 'Saheliyon Ki Bari', 'Fateh Sagar Lake', 'Sajjangarh Monsoon Palace'],
    recommended_duration: '2 Nights',
    best_season: 'September to March',
    suggested_itinerary: [
      {
        dayTitle: 'Udaipur City Palace & Lake Pichola',
        summary: 'Tour City Palace, Saheliyon Ki Bari, Fateh Sagar, and sunset boat ride on Lake Pichola.',
        activities: ['City Palace Udaipur', 'Lake Pichola Boat Ride', 'Saheliyon Ki Bari'],
      },
    ],
  },
  {
    id: 'dest-rj-jodhpur',
    name: 'Jodhpur',
    state_or_area: 'Rajasthan',
    region: 'West India',
    description: 'Blue City dominated by Mehrangarh Fort, Jaswant Thada, and Umaid Bhawan Palace.',
    attractions: ['Mehrangarh Fort', 'Jaswant Thada', 'Umaid Bhawan Palace Museum', 'Clock Tower Market'],
    recommended_duration: '1-2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Jodhpur Blue City Tour',
        summary: 'Explore Mehrangarh Fort, Jaswant Thada, and Umaid Bhawan Palace.',
        activities: ['Mehrangarh Fort', 'Jaswant Thada', 'Umaid Bhawan Palace Museum'],
      },
    ],
  },
  {
    id: 'dest-rj-jaisalmer',
    name: 'Jaisalmer & Sam Sand Dunes',
    state_or_area: 'Rajasthan',
    region: 'West India',
    description: 'Golden City of the Thar Desert famous for Sonar Quila Living Fort, Havelis, and Desert Camps.',
    attractions: ['Jaisalmer Fort (Sonar Quila)', 'Patwon Ki Haveli', 'Gadisar Lake', 'Sam Sand Dunes Safari & Camp', 'Kuldhara Village'],
    recommended_duration: '2 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Golden Fort & Desert Camp',
        summary: 'Visit Sonar Quila & Havelis, then head to Sam Sand Dunes for camel safari and folk cultural night.',
        activities: ['Jaisalmer Fort (Sonar Quila)', 'Patwon Ki Haveli', 'Sam Sand Dunes Safari & Camp'],
      },
    ],
  },
  {
    id: 'dest-ga-goa',
    name: 'Goa (North & South)',
    state_or_area: 'Goa',
    region: 'West India',
    description: 'Vibrant North Goa beaches & forts paired with peaceful South Goa beaches and Old Goa churches.',
    attractions: ['Baga, Calangute & Anjuna Beaches', 'Fort Aguada & Chapora Fort', 'Basilica of Bom Jesus (Old Goa)', 'Palolem & Colva Beaches', 'Mandovi River Cruise', 'Dudhsagar Falls (Seasonal)'],
    recommended_duration: '3-4 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'North Goa Beaches & Forts',
        summary: 'Explore Fort Aguada, Calangute, Baga, Anjuna, and Chapora Fort.',
        activities: ['Fort Aguada & Chapora Fort', 'Baga, Calangute & Anjuna Beaches'],
      },
      {
        dayTitle: 'Old Goa Churches & South Goa',
        summary: 'Visit Basilica of Bom Jesus, Mangueshi Temple, and South Goa beaches.',
        activities: ['Basilica of Bom Jesus (Old Goa)', 'Palolem & Colva Beaches', 'Mandovi River Cruise'],
      },
    ],
  },
  {
    id: 'dest-mh-mumbai-lonavala',
    name: 'Mumbai, Lonavala & Mahabaleshwar',
    state_or_area: 'Maharashtra',
    region: 'West India',
    description: 'Cosmopolitan Mumbai paired with Sahyadri hill stations Lonavala, Khandala, and Mahabaleshwar.',
    attractions: ['Gateway of India & Marine Drive', 'Elephanta Caves', 'Lonavala & Bhushi Dam', 'Karla Caves', "Mahabaleshwar Arthur's Seat", 'Venna Lake'],
    recommended_duration: '2-4 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Mumbai & Sahyadri Hills',
        summary: 'Explore iconic Mumbai landmarks or unwind across Lonavala & Mahabaleshwar.',
        activities: ['Gateway of India & Marine Drive', 'Lonavala & Bhushi Dam', 'Venna Lake'],
      },
    ],
  },
  {
    id: 'dest-gj-kutch-gir-sou',
    name: 'Gujarat (Kutch, Gir, Somnath & SoU)',
    state_or_area: 'Gujarat',
    region: 'West India',
    description: 'Rann of Kutch White Desert, Statue of Unity, Gir Asiatic Lions, and Somnath-Dwarka temples.',
    attractions: ['White Rann of Kutch', 'Statue of Unity (Kevadia)', 'Gir National Park Safari', 'Somnath Temple', 'Dwarkadhish Temple'],
    recommended_duration: '3-6 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Gujarat Heritage & Wildlife',
        summary: 'Customized sightseeing across White Rann, Gir Safari, Somnath-Dwarka, or Statue of Unity.',
        activities: ['White Rann of Kutch', 'Statue of Unity (Kevadia)', 'Gir National Park Safari', 'Somnath Temple'],
      },
    ],
  },

  // SOUTH INDIA
  {
    id: 'dest-kl-munnar',
    name: 'Munnar',
    state_or_area: 'Kerala',
    region: 'South India',
    description: 'Western Ghats tea-plantation hill station famous for Eravikulam National Park, Mattupetty Dam, and Echo Point.',
    attractions: ['Eravikulam National Park', 'Tea Museum', 'Mattupetty Dam', 'Echo Point', 'Kundala Lake', 'Top Station'],
    recommended_duration: '2 Nights',
    best_season: 'September to May',
    suggested_itinerary: [
      {
        dayTitle: 'Munnar Tea Gardens & Dams',
        summary: 'Visit Eravikulam National Park, Tea Museum, Mattupetty Dam, and Echo Point.',
        activities: ['Eravikulam National Park', 'Tea Museum', 'Mattupetty Dam', 'Echo Point'],
      },
    ],
  },
  {
    id: 'dest-kl-alleppey',
    name: 'Alleppey (Houseboats)',
    state_or_area: 'Kerala',
    region: 'South India',
    description: 'Famous for palm-fringed Kerala backwater houseboat cruises and Vembanad Lake.',
    attractions: ['Backwater Houseboat Cruise', 'Vembanad Lake', 'Alappuzha Beach', 'Shikara Canal Tour', 'Marari Beach'],
    recommended_duration: '1-2 Nights',
    best_season: 'September to March',
    suggested_itinerary: [
      {
        dayTitle: 'Alleppey Backwater Houseboat',
        summary: 'Board traditional Kerala houseboat to cruise scenic canals and Vembanad Lake.',
        activities: ['Backwater Houseboat Cruise', 'Vembanad Lake'],
      },
    ],
  },
  {
    id: 'dest-kl-thekkady-kochi',
    name: 'Kochi, Thekkady & Kovalam',
    state_or_area: 'Kerala',
    region: 'South India',
    description: 'Fort Kochi heritage, Periyar wildlife & spice tours in Thekkady, and Kovalam coastline.',
    attractions: ['Fort Kochi & Chinese Fishing Nets', 'Periyar Lake Boat Safari', 'Spice Plantation Tour', 'Kathakali Show', 'Kovalam Lighthouse Beach'],
    recommended_duration: '2-3 Nights',
    best_season: 'September to May',
    suggested_itinerary: [
      {
        dayTitle: 'Kochi Heritage & Thekkady Spice Tour',
        summary: 'Explore Fort Kochi landmarks, Thekkady spice plantations, and Periyar Lake safari.',
        activities: ['Fort Kochi & Chinese Fishing Nets', 'Periyar Lake Boat Safari', 'Spice Plantation Tour', 'Kovalam Lighthouse Beach'],
      },
    ],
  },
  {
    id: 'dest-kl-wayanad',
    name: 'Wayanad',
    state_or_area: 'Kerala',
    region: 'South India',
    description: 'Lush Kerala highlands famed for Edakkal Caves, Banasura Sagar Dam, and Soochipara Waterfalls.',
    attractions: ['Edakkal Caves', 'Banasura Sagar Dam', 'Pookode Lake', 'Soochipara Waterfalls', 'Chembra Peak View'],
    recommended_duration: '2 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Wayanad Caves, Dam & Lakes',
        summary: 'Explore Edakkal Caves, Banasura Sagar Dam, Pookode Lake, and waterfalls.',
        activities: ['Edakkal Caves', 'Banasura Sagar Dam', 'Pookode Lake', 'Soochipara Waterfalls'],
      },
    ],
  },
  {
    id: 'dest-tn-ooty-kodaikanal',
    name: 'Ooty, Coonoor & Kodaikanal',
    state_or_area: 'Tamil Nadu',
    region: 'South India',
    description: 'Nilgiri and Palani hill stations famed for Botanical Gardens, Toy Train, and Kodai Lake.',
    attractions: ['Ooty Botanical Garden & Lake', 'Doddabetta Peak', 'Nilgiri Toy Train (Coonoor)', "Coaker's Walk (Kodaikanal)", 'Kodai Lake', 'Pillar Rocks'],
    recommended_duration: '3-4 Nights',
    best_season: 'March to June & Sep to Nov',
    suggested_itinerary: [
      {
        dayTitle: 'Ooty & Coonoor Sightseeing',
        summary: 'Visit Botanical Garden, Doddabetta Peak, Ooty Lake, and Coonoor tea gardens.',
        activities: ['Ooty Botanical Garden & Lake', 'Doddabetta Peak', 'Nilgiri Toy Train (Coonoor)'],
      },
      {
        dayTitle: 'Kodaikanal Lake & Viewpoints',
        summary: "Explore Coaker's Walk, Pillar Rocks, and Kodai Lake.",
        activities: ["Coaker's Walk (Kodaikanal)", 'Kodai Lake', 'Pillar Rocks'],
      },
    ],
  },
  {
    id: 'dest-tn-temple-pondicherry',
    name: 'Madurai, Rameswaram & Pondicherry',
    state_or_area: 'Tamil Nadu & Puducherry',
    region: 'South India',
    description: 'Heritage & coastal South India trail from Meenakshi Temple & Dhanushkodi to Pondicherry White Town.',
    attractions: ['Meenakshi Amman Temple (Madurai)', 'Ramanathaswamy Temple & Dhanushkodi', 'Vivekananda Rock Memorial (Kanyakumari)', 'Pondicherry White Town & Auroville'],
    recommended_duration: '3-5 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'South Tamil Nadu & Pondicherry Trail',
        summary: 'Visit Madurai Meenakshi Temple, Rameswaram Pamban Bridge, Kanyakumari, or Pondicherry.',
        activities: ['Meenakshi Amman Temple (Madurai)', 'Ramanathaswamy Temple & Dhanushkodi', 'Pondicherry White Town & Auroville'],
      },
    ],
  },
  {
    id: 'dest-ka-coorg-mysuru',
    name: 'Coorg, Mysuru & Chikmagalur',
    state_or_area: 'Karnataka',
    region: 'South India',
    description: 'Mysore Palace combined with coffee hills of Coorg and Chikmagalur.',
    attractions: ['Mysore Palace', 'Brindavan Gardens', 'Abbey Falls (Coorg)', "Raja's Seat & Dubare Camp", 'Mullayanagiri Peak (Chikmagalur)'],
    recommended_duration: '3-4 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Mysuru Palace & Coorg Coffee Hills',
        summary: 'Tour Mysore Palace and explore Abbey Falls, Raja Seat, and coffee plantations in Coorg.',
        activities: ['Mysore Palace', 'Abbey Falls (Coorg)', "Raja's Seat & Dubare Camp"],
      },
    ],
  },
  {
    id: 'dest-ka-hampi-gokarna',
    name: 'Hampi & Gokarna',
    state_or_area: 'Karnataka',
    region: 'South India',
    description: 'UNESCO Vijayanagara ruins in Hampi paired with serene beaches of Gokarna.',
    attractions: ['Virupaksha Temple', 'Vittala Stone Chariot', 'Lotus Mahal', 'Om & Kudle Beach (Gokarna)', 'Murudeshwar'],
    recommended_duration: '2-4 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Hampi Heritage & Gokarna Coast',
        summary: 'Explore Virupaksha & Vittala Temples in Hampi and sunset beaches of Gokarna.',
        activities: ['Virupaksha Temple', 'Vittala Stone Chariot', 'Om & Kudle Beach (Gokarna)'],
      },
    ],
  },

  // NORTH-EAST INDIA
  {
    id: 'dest-ne-shillong-cherrapunji',
    name: 'Shillong, Cherrapunji & Dawki',
    state_or_area: 'Meghalaya',
    region: 'North-East India',
    description: 'Abode of Clouds featuring Umiam Lake, Nohkalikai Falls, Double Decker Living Root Bridge, and Dawki.',
    attractions: ['Umiam Lake', 'Shillong Peak & Elephant Falls', 'Nohkalikai Falls (Cherrapunji)', 'Double Decker Living Root Bridge', 'Dawki Umngot River', 'Mawlynnong Cleanest Village'],
    recommended_duration: '3-4 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Shillong & Umiam Lake',
        summary: "Arrive in Guwahati, stop at Umiam Lake, explore Ward's Lake & Elephant Falls.",
        activities: ['Umiam Lake', 'Shillong Peak & Elephant Falls'],
      },
      {
        dayTitle: 'Cherrapunji Waterfalls & Caves',
        summary: 'Visit Nohkalikai Falls, Seven Sisters Falls, and Mawsmai Cave.',
        activities: ['Nohkalikai Falls (Cherrapunji)', 'Double Decker Living Root Bridge'],
      },
      {
        dayTitle: 'Dawki Umngot & Mawlynnong',
        summary: "Visit Asia's cleanest village Mawlynnong and boat on crystal-clear Umngot River in Dawki.",
        activities: ['Mawlynnong Cleanest Village', 'Dawki Umngot River'],
      },
    ],
  },
  {
    id: 'dest-ne-kaziranga-guwahati',
    name: 'Guwahati & Kaziranga',
    state_or_area: 'Assam',
    region: 'North-East India',
    description: 'Maa Kamakhya Temple and Brahmaputra river combined with Kaziranga one-horned rhino safaris.',
    attractions: ['Kaziranga Jeep & Elephant Safari', 'Maa Kamakhya Temple', 'Brahmaputra Sunset Cruise', 'Orchid Park'],
    recommended_duration: '2-3 Nights',
    best_season: 'November to April',
    suggested_itinerary: [
      {
        dayTitle: 'Kamakhya Darshan & Kaziranga Safari',
        summary: 'Visit Maa Kamakhya Temple in Guwahati and enjoy jungle safaris in Kaziranga.',
        activities: ['Maa Kamakhya Temple', 'Kaziranga Jeep & Elephant Safari', 'Brahmaputra Sunset Cruise'],
      },
    ],
  },
  {
    id: 'dest-ne-tawang',
    name: 'Tawang, Sela Pass & Dirang',
    state_or_area: 'Arunachal Pradesh',
    region: 'North-East India',
    description: 'Eastern Himalayan circuit crossing Sela Pass to Tawang Monastery, Madhuri Lake, and Bomdila.',
    attractions: ['Tawang Monastery', 'Sela Pass & Sela Lake', 'Jaswant Garh War Memorial', 'Madhuri Lake (Sangestar)', 'Bumla Pass (Permit)', 'Dirang Monastery'],
    recommended_duration: '4-5 Nights',
    best_season: 'March to June & Sep to Nov',
    suggested_itinerary: [
      {
        dayTitle: 'Dirang to Tawang via Sela Pass',
        summary: 'Cross scenic Sela Pass and Jaswant Garh en route to Tawang.',
        activities: ['Sela Pass & Sela Lake', 'Jaswant Garh War Memorial', 'Tawang Monastery'],
      },
      {
        dayTitle: 'Tawang Monastery, Madhuri Lake & Bumla',
        summary: 'Explore Tawang Monastery, Sangestar (Madhuri) Lake, and Bumla Pass (Army permit).',
        activities: ['Tawang Monastery', 'Madhuri Lake (Sangestar)', 'Bumla Pass (Permit)'],
      },
    ],
  },

  // OTHER POPULAR INDIA CIRCUITS & ISLANDS
  {
    id: 'dest-od-puri-konark-chilika',
    name: 'Puri, Konark & Bhubaneswar',
    state_or_area: 'Odisha',
    region: 'East India',
    description: 'Golden Triangle of Odisha featuring Jagannath Puri, Konark Sun Temple, and Chilika Lake dolphins.',
    attractions: ['Jagannath Temple (Puri)', 'Konark Sun Temple', 'Puri Golden Beach', 'Chilika Lake (Satapada)', 'Lingaraj Temple & Udayagiri'],
    recommended_duration: '3 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Puri, Konark & Chilika Tour',
        summary: 'Visit Jagannath Temple, Konark Sun Temple, and Chilika dolphin lagoon.',
        activities: ['Jagannath Temple (Puri)', 'Konark Sun Temple', 'Chilika Lake (Satapada)'],
      },
    ],
  },
  {
    id: 'dest-mp-khajuraho-bandhavgarh',
    name: 'Khajuraho, Bandhavgarh & Kanha',
    state_or_area: 'Madhya Pradesh',
    region: 'Central India',
    description: 'UNESCO Western Group of Temples in Khajuraho paired with Bandhavgarh & Kanha Tiger Reserves.',
    attractions: ['Khajuraho Western Temples', 'Raneh Falls', 'Bandhavgarh Tiger Safari', 'Kanha National Park'],
    recommended_duration: '3-4 Nights',
    best_season: 'October to June',
    suggested_itinerary: [
      {
        dayTitle: 'Khajuraho Temples & Tiger Safari',
        summary: 'Guided UNESCO Khajuraho temple tour and wildlife safaris in Bandhavgarh/Kanha.',
        activities: ['Khajuraho Western Temples', 'Bandhavgarh Tiger Safari'],
      },
    ],
  },
  {
    id: 'dest-mp-ujjain-pachmarhi',
    name: 'Ujjain, Indore & Pachmarhi',
    state_or_area: 'Madhya Pradesh',
    region: 'Central India',
    description: 'Mahakaleshwar Jyotirlinga pilgrimage corridor paired with Satpura hills of Pachmarhi.',
    attractions: ['Mahakaleshwar Temple & Mahakal Lok', 'Omkareshwar Jyotirlinga', 'Bee Falls & Dhoopgarh (Pachmarhi)', 'Sanchi Stupa'],
    recommended_duration: '2-4 Nights',
    best_season: 'October to March',
    suggested_itinerary: [
      {
        dayTitle: 'Ujjain Mahakal & Pachmarhi Hills',
        summary: 'Darshan at Mahakal Lok & Omkareshwar, or Satpura hill viewpoints of Pachmarhi.',
        activities: ['Mahakaleshwar Temple & Mahakal Lok', 'Omkareshwar Jyotirlinga', 'Bee Falls & Dhoopgarh (Pachmarhi)'],
      },
    ],
  },
  {
    id: 'dest-is-portblair',
    name: 'Port Blair (Andaman)',
    state_or_area: 'Andaman & Nicobar Islands',
    region: 'Islands',
    description: "Island capital known for Cellular Jail Light & Sound Show, Ross Island, and Corbyn's Cove.",
    attractions: ['Cellular Jail & Light Show', 'Ross Island', 'North Bay Coral Island', "Corbyn's Cove Beach", 'Chidiya Tapu Sunset'],
    recommended_duration: '2 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Port Blair Cellular Jail & Ross Island',
        summary: 'Visit Cellular Jail, evening Light & Sound show, and ferry to Ross & North Bay Islands.',
        activities: ['Cellular Jail & Light Show', 'Ross Island', "Corbyn's Cove Beach"],
      },
    ],
  },
  {
    id: 'dest-is-havelock-neil',
    name: 'Havelock & Neil Island (Andaman)',
    state_or_area: 'Andaman & Nicobar Islands',
    region: 'Islands',
    description: 'White-sand beaches of Radhanagar, Elephant Beach water sports, and Neil Natural Bridge.',
    attractions: ['Radhanagar Beach (Havelock)', 'Elephant Beach Water Sports', 'Kalapathar Beach', 'Bharatpur & Laxmanpur Beach (Neil)', 'Natural Bridge'],
    recommended_duration: '2-3 Nights',
    best_season: 'October to May',
    suggested_itinerary: [
      {
        dayTitle: 'Havelock Radhanagar & Elephant Beach',
        summary: 'Cruise to Havelock Island for sunset at Radhanagar Beach and water activities at Elephant Beach.',
        activities: ['Radhanagar Beach (Havelock)', 'Elephant Beach Water Sports'],
      },
      {
        dayTitle: 'Neil Island Natural Bridge',
        summary: 'Ferry to Neil Island to explore Natural Bridge, Bharatpur, and Laxmanpur beaches.',
        activities: ['Natural Bridge', 'Bharatpur & Laxmanpur Beach (Neil)'],
      },
    ],
  },
  {
    id: 'dest-bt-paro-thimphu',
    name: 'Bhutan (Paro, Thimphu & Punakha)',
    state_or_area: 'Bhutan',
    region: 'East India',
    description: "Cross-border Himalayan kingdom featuring Tiger's Nest, Dochula Pass, Thimphu, and Punakha Dzong.",
    attractions: ["Taktsang Monastery (Tiger's Nest)", 'Buddha Dordenma (Thimphu)', 'Dochula Pass (108 Chortens)', 'Punakha Dzong & Suspension Bridge', 'Tashichho Dzong'],
    recommended_duration: '5-6 Nights',
    best_season: 'March to May & Oct to Dec',
    suggested_itinerary: [
      {
        dayTitle: "Thimphu, Punakha & Paro Tiger's Nest",
        summary: "Explore Buddha Dordenma, cross Dochula Pass to Punakha Dzong, and hike to Paro Tiger's Nest.",
        activities: ['Buddha Dordenma (Thimphu)', 'Dochula Pass (108 Chortens)', 'Punakha Dzong & Suspension Bridge', "Taktsang Monastery (Tiger's Nest)"],
      },
    ],
  },
];

const SEED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const PAN_INDIA_DEFAULT_DESTINATIONS: Destination[] = RAW_SEED_DESTINATIONS.map((d) => ({
  id: d.id,
  name: d.name,
  state_or_area: d.state_or_area,
  region: d.region,
  description: d.description,
  attractions_json: JSON.stringify(d.attractions),
  recommended_duration: d.recommended_duration,
  best_season: d.best_season,
  suggested_itinerary_json: JSON.stringify(d.suggested_itinerary),
  travel_distance: '',
  seasonal_advisory: d.seasonal_advisory || '',
  admin_notes: '',
  is_active: 1,
  created_at: SEED_TIMESTAMP,
  updated_at: SEED_TIMESTAMP,
}));

export const POPULAR_INDIA_HUBS: string[] = [
  'NJP Railway Station / Bagdogra Airport (IXB)',
  'Siliguri / Gangtok Bus Stand',
  'Delhi Airport (DEL) / New Delhi Railway Stn',
  'Chandigarh Airport / Railway Station',
  'Dehradun Airport / Haridwar Railway Stn',
  'Srinagar Airport (SXR)',
  'Leh Kushok Bakula Airport (IXL)',
  'Jaipur Airport / Railway Station',
  'Udaipur Airport / Railway Station',
  'Goa Airport (GOI / GOX) / Madgaon Stn',
  'Kochi Airport (COK) / Ernakulam Stn',
  'Guwahati Airport (GAU) / Railway Stn',
  'Port Blair Airport (IXZ)',
  'Bhubaneswar / Puri Railway Stn',
  'Mumbai / Pune Airport / Stn',
];

export interface MealPlanOption {
  code: 'EP' | 'CP' | 'MAP' | 'AP' | 'AI';
  label: string;
  shortLabel: string;
}

export const MEAL_PLAN_OPTIONS: MealPlanOption[] = [
  { code: 'EP', label: 'EP — Room Only (No Meals Included)', shortLabel: 'EP (Room Only)' },
  { code: 'CP', label: 'CP — Daily Breakfast Only', shortLabel: 'CP (Breakfast)' },
  { code: 'MAP', label: 'MAP — Daily Breakfast & Dinner', shortLabel: 'MAP (Breakfast + Dinner)' },
  { code: 'AP', label: 'AP — All Meals (Breakfast, Lunch & Dinner)', shortLabel: 'AP (All Meals)' },
  { code: 'AI', label: 'AI — All Inclusive (Meals & Snacks)', shortLabel: 'AI (All Inclusive)' },
];

export function parseAttractionsList(rawJson: string): string[] {
  try {
    const arr = JSON.parse(rawJson || '[]');
    return Array.isArray(arr) ? arr.map((x) => String(x).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}
