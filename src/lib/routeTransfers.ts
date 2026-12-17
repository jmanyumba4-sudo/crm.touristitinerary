interface TransferPair {
  a: string[];
  b: string[];
  summary: string;
}

const KNOWN_TRANSFER_PAIRS: TransferPair[] = [
  // NJP / Bagdogra (IXB) <-> North Bengal & Sikkim
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['gangtok'], summary: 'approx. 4 to 4.5 hours (125 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['darjeeling'], summary: 'approx. 2.5 to 3 hours (70 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['kalimpong'], summary: 'approx. 2.5 to 3 hours (75 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['pelling'], summary: 'approx. 4.5 to 5 hours (135 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['mirik'], summary: 'approx. 2 hours (55 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['dooars', 'lataguri', 'jaldapara'], summary: 'approx. 2 to 2.5 hours (80 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['zuluk'], summary: 'approx. 4.5 to 5 hours (135 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['namchi'], summary: 'approx. 3.5 to 4 hours (95 km)' },
  { a: ['njp', 'bagdogra', 'ixb', 'siliguri'], b: ['ravangla'], summary: 'approx. 4 hours (115 km)' },

  // Sikkim & Darjeeling Inter-Town Transfers
  { a: ['darjeeling'], b: ['kalimpong'], summary: 'approx. 2 to 2.5 hours (50 km)' },
  { a: ['darjeeling'], b: ['gangtok'], summary: 'approx. 3.5 to 4 hours (100 km)' },
  { a: ['darjeeling'], b: ['pelling'], summary: 'approx. 3.5 to 4 hours (75 km)' },
  { a: ['darjeeling'], b: ['mirik'], summary: 'approx. 1.5 to 2 hours (45 km)' },
  { a: ['gangtok'], b: ['kalimpong'], summary: 'approx. 2.5 to 3 hours (75 km)' },
  { a: ['gangtok'], b: ['pelling'], summary: 'approx. 4.5 to 5 hours (125 km)' },
  { a: ['gangtok'], b: ['lachen'], summary: 'approx. 5 to 6 hours (115 km)' },
  { a: ['gangtok'], b: ['lachung'], summary: 'approx. 5 to 6 hours (115 km)' },
  { a: ['lachen'], b: ['lachung'], summary: 'approx. 2 to 2.5 hours (50 km via Chungthang)' },
  { a: ['gangtok'], b: ['tsomgo', 'baba mandir', 'nathula'], summary: 'approx. 1.5 to 2 hours each way (40 km)' },
  { a: ['gangtok'], b: ['zuluk'], summary: 'approx. 3.5 to 4 hours (95 km)' },
  { a: ['gangtok'], b: ['namchi'], summary: 'approx. 2.5 to 3 hours (78 km)' },
  { a: ['gangtok'], b: ['ravangla'], summary: 'approx. 2.5 to 3 hours (68 km)' },
  { a: ['pelling'], b: ['kalimpong'], summary: 'approx. 3.5 hours (85 km)' },
  { a: ['pelling'], b: ['ravangla'], summary: 'approx. 2 to 2.5 hours (50 km)' },
  { a: ['pelling'], b: ['namchi'], summary: 'approx. 2.5 hours (60 km)' },
  { a: ['lachen'], b: ['gurudongmar'], summary: 'approx. 2.5 to 3 hours each way (65 km)' },
  { a: ['lachung'], b: ['yumthang'], summary: 'approx. 1 to 1.5 hours each way (25 km)' },
  { a: ['kalimpong'], b: ['dooars', 'lataguri'], summary: 'approx. 2 to 2.5 hours (65 km)' },

  // Himachal & Uttarakhand
  { a: ['delhi'], b: ['shimla'], summary: 'approx. 7 to 8 hours (350 km)' },
  { a: ['chandigarh'], b: ['shimla'], summary: 'approx. 3.5 hours (115 km)' },
  { a: ['shimla'], b: ['manali'], summary: 'approx. 7 to 8 hours (250 km)' },
  { a: ['delhi'], b: ['manali'], summary: 'approx. 11 to 12 hours (530 km)' },
  { a: ['chandigarh'], b: ['manali'], summary: 'approx. 6.5 to 7.5 hours (280 km)' },
  { a: ['manali'], b: ['dharamshala'], summary: 'approx. 6 to 7 hours (230 km)' },
  { a: ['dharamshala'], b: ['dalhousie'], summary: 'approx. 3.5 to 4 hours (120 km)' },
  { a: ['delhi'], b: ['nainital'], summary: 'approx. 6.5 to 7 hours (300 km)' },
  { a: ['delhi'], b: ['mussoorie'], summary: 'approx. 6.5 to 7 hours (290 km)' },
  { a: ['haridwar', 'dehradun', 'rishikesh'], b: ['mussoorie'], summary: 'approx. 2 to 2.5 hours (75 km)' },
  { a: ['nainital'], b: ['corbett'], summary: 'approx. 2 hours (65 km)' },
  { a: ['rishikesh', 'haridwar'], b: ['auli'], summary: 'approx. 7 to 8 hours (260 km)' },

  // Kashmir & Ladakh
  { a: ['srinagar'], b: ['gulmarg'], summary: 'approx. 1.5 to 2 hours (50 km)' },
  { a: ['srinagar'], b: ['pahalgam'], summary: 'approx. 2.5 to 3 hours (90 km)' },
  { a: ['srinagar'], b: ['sonamarg'], summary: 'approx. 2.5 to 3 hours (80 km)' },
  { a: ['gulmarg'], b: ['pahalgam'], summary: 'approx. 4 hours (140 km)' },
  { a: ['leh'], b: ['nubra'], summary: 'approx. 4.5 to 5 hours (125 km via Khardung La)' },
  { a: ['nubra'], b: ['pangong'], summary: 'approx. 5 to 6 hours (160 km via Shyok route)' },
  { a: ['pangong'], b: ['leh'], summary: 'approx. 5 to 6 hours (160 km via Chang La)' },

  // Golden Triangle, Rajasthan & West
  { a: ['delhi'], b: ['agra'], summary: 'approx. 3.5 to 4 hours (230 km)' },
  { a: ['agra'], b: ['jaipur'], summary: 'approx. 4.5 to 5 hours (240 km)' },
  { a: ['delhi'], b: ['jaipur'], summary: 'approx. 4.5 to 5 hours (270 km)' },
  { a: ['jaipur'], b: ['jodhpur'], summary: 'approx. 5.5 to 6 hours (335 km)' },
  { a: ['jodhpur'], b: ['udaipur'], summary: 'approx. 4.5 to 5 hours (250 km)' },
  { a: ['jodhpur'], b: ['jaisalmer'], summary: 'approx. 4.5 to 5 hours (285 km)' },
  { a: ['jaipur'], b: ['udaipur'], summary: 'approx. 6 to 6.5 hours (395 km)' },
  { a: ['mumbai'], b: ['lonavala', 'mahabaleshwar'], summary: 'approx. 2.5 to 5 hours (85 to 260 km)' },

  // Kerala, South, North-East & Islands
  { a: ['kochi', 'cochin'], b: ['munnar'], summary: 'approx. 4 hours (130 km)' },
  { a: ['munnar'], b: ['thekkady'], summary: 'approx. 3 hours (95 km)' },
  { a: ['thekkady'], b: ['alleppey'], summary: 'approx. 3.5 to 4 hours (140 km)' },
  { a: ['alleppey'], b: ['kochi', 'cochin'], summary: 'approx. 1.5 hours (55 km)' },
  { a: ['munnar'], b: ['alleppey'], summary: 'approx. 4.5 to 5 hours (170 km)' },
  { a: ['guwahati'], b: ['shillong'], summary: 'approx. 2.5 to 3 hours (100 km)' },
  { a: ['guwahati'], b: ['kaziranga'], summary: 'approx. 4 to 4.5 hours (195 km)' },
  { a: ['shillong'], b: ['kaziranga'], summary: 'approx. 5.5 to 6 hours (250 km)' },
  { a: ['guwahati'], b: ['tawang'], summary: 'approx. 11 to 12 hours (with Dirang/Bomdila stopover)' },
  { a: ['port blair'], b: ['havelock'], summary: 'approx. 1.5 to 2 hours by ferry' },
  { a: ['havelock'], b: ['neil'], summary: 'approx. 1 hour by ferry' },
  { a: ['neil'], b: ['port blair'], summary: 'approx. 1.5 hours by ferry' },
];

function matchesKeywords(place: string, keywords: string[]): boolean {
  const lower = place.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

export function estimateTransferDuration(fromPlace: string, toPlace: string): string {
  const from = (fromPlace || '').trim();
  const to = (toPlace || '').trim();
  if (!from || !to) return 'approx. 2 to 4 hours by road';
  if (from.toLowerCase() === to.toLowerCase()) return 'local travel';

  for (const pair of KNOWN_TRANSFER_PAIRS) {
    const forward = matchesKeywords(from, pair.a) && matchesKeywords(to, pair.b);
    const reverse = matchesKeywords(from, pair.b) && matchesKeywords(to, pair.a);
    if (forward || reverse) {
      return pair.summary;
    }
  }

  return 'approx. 2.5 to 4 hours by private cab (depending on road & traffic conditions)';
}

export function buildRouteTransferSummary(
  pickupLocation: string,
  destinations: string[],
  dropLocation: string
): string {
  const legs: string[] = [];
  const stops = [pickupLocation, ...destinations, dropLocation].map((s) => s.trim()).filter(Boolean);
  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i];
    const to = stops[i + 1];
    if (from.toLowerCase() === to.toLowerCase()) continue;
    legs.push(`${from} → ${to} (${estimateTransferDuration(from, to)})`);
  }
  return legs.join(' | ');
}
