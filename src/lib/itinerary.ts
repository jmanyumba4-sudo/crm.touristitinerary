import { estimateTransferDuration } from './routeTransfers';
import type { Destination, ItineraryDay, SuggestedDayTemplate } from '../types';

function addDaysToIso(startIso: string, offset: number): string {
  if (!startIso || !/^\d{4}-\d{2}-\d{2}$/.test(startIso)) return `Day ${offset + 1}`;
  const dt = new Date(`${startIso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return `Day ${offset + 1}`;
  dt.setUTCDate(dt.getUTCDate() + offset);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function parseJsonArray<T>(rawJson: string): T[] {
  try {
    const parsed = JSON.parse(rawJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function formatSightseeingBlock(
  title: string,
  summary: string,
  spots: string[],
  extraAdvisory?: string
): { description: string; activities: string[]; seasonalNote: string } {
  const cleanSpots = uniqueStrings(spots);
  const sightseeingSentence =
    cleanSpots.length > 0
      ? `Today you will visit: ${cleanSpots.join(', ')}.`
      : '';

  const baseDesc = summary.trim() || `Enjoy a full-day tour of ${title}.`;
  const description = sightseeingSentence
    ? `${baseDesc}${baseDesc.endsWith('.') ? '' : '.'} ${sightseeingSentence}`
    : baseDesc;

  return {
    description,
    activities: cleanSpots,
    seasonalNote: extraAdvisory || '',
  };
}

export function generateDraftItinerary(params: {
  days: number;
  startDate: string;
  pickupLocation: string;
  dropLocation: string;
  selectedDestinations: Destination[];
  selectedSightseeing?: Record<string, string[]>;
}): ItineraryDay[] {
  const totalDays = Math.max(1, Math.min(30, params.days || 1));
  const dests = params.selectedDestinations;
  const pickup = params.pickupLocation || 'Arrival Point';
  const drop = params.dropLocation || 'Departure Point';
  const customMap = params.selectedSightseeing || {};

  const resolveSpotsForDest = (d: Destination): string[] => {
    if (Object.prototype.hasOwnProperty.call(customMap, d.name)) {
      return uniqueStrings(customMap[d.name] || []);
    }
    return uniqueStrings(parseJsonArray<string>(d.attractions_json));
  };

  if (totalDays === 1) {
    const allAttractions = uniqueStrings(
      dests.flatMap((d) => {
        const chosen = resolveSpotsForDest(d);
        return [d.name, ...chosen];
      })
    );
    const primary = dests[0];
    const formatted = formatSightseeingBlock(
      primary ? primary.name : 'Day Excursion',
      primary
        ? `Pickup from ${pickup}, explore ${dests.map((d) => d.name).join(', ')}, and drop at ${drop}.`
        : `Pickup from ${pickup} and sightseeing transfer to ${drop}.`,
      allAttractions,
      dests.map((d) => d.seasonal_advisory).filter(Boolean).join(' ')
    );

    return [
      {
        dayNumber: 1,
        dateLabel: addDaysToIso(params.startDate, 0),
        title: primary
          ? `Arrival at ${pickup}, ${primary.name} Sightseeing & Departure`
          : `Day Excursion (${pickup} to ${drop})`,
        location: dests.map((d) => d.name).join(', ') || pickup,
        description: formatted.description,
        activities: ['Pickup & Transfer', ...formatted.activities, `Drop at ${drop}`],
        seasonalNote: formatted.seasonalNote || 'Subject to local weather, traffic, and road conditions.',
      },
    ];
  }

  // Build rich sightseeing blocks from ALL selected destinations + their attractions_json
  interface CandidateBlock {
    destName: string;
    title: string;
    description: string;
    activities: string[];
    seasonalNote: string;
  }

  const candidateBlocks: CandidateBlock[] = [];
  for (const d of dests) {
    const hasCustomSelection = Object.prototype.hasOwnProperty.call(customMap, d.name);
    const chosenAttractions = resolveSpotsForDest(d);
    const templates = parseJsonArray<SuggestedDayTemplate>(d.suggested_itinerary_json);

    if (hasCustomSelection) {
      // Strictly honor the user's manually selected sightseeing spots for this destination
      if (chosenAttractions.length > 4) {
        const mid = Math.ceil(chosenAttractions.length / 2);
        const firstHalf = chosenAttractions.slice(0, mid);
        const secondHalf = chosenAttractions.slice(mid);

        const f1 = formatSightseeingBlock(
          `${d.name} Sightseeing — Part 1`,
          `Explore top sightseeing spots in and around ${d.name}.`,
          firstHalf,
          d.seasonal_advisory
        );
        candidateBlocks.push({
          destName: d.name,
          title: `${d.name} Sightseeing & Highlights`,
          description: f1.description,
          activities: f1.activities,
          seasonalNote: f1.seasonalNote,
        });

        const f2 = formatSightseeingBlock(
          `${d.name} Excursion & Sightseeing — Part 2`,
          `Continue exploring ${d.name} landmarks and viewpoints.`,
          secondHalf,
          d.seasonal_advisory
        );
        candidateBlocks.push({
          destName: d.name,
          title: `${d.name} Excursions & Local Points`,
          description: f2.description,
          activities: f2.activities,
          seasonalNote: f2.seasonalNote,
        });
      } else {
        const formatted = formatSightseeingBlock(
          `${d.name} Full-Day Sightseeing`,
          chosenAttractions.length > 0
            ? `Enjoy a curated sightseeing tour of ${d.name} covering your selected highlights.`
            : `${d.name} arrival, leisure exploration, and overnight stay.`,
          chosenAttractions,
          d.seasonal_advisory
        );
        candidateBlocks.push({
          destName: d.name,
          title: `${d.name} Sightseeing Tour`,
          description: formatted.description,
          activities: formatted.activities,
          seasonalNote: formatted.seasonalNote,
        });
      }
    } else if (templates.length > 0) {
      templates.forEach((tpl, idx) => {
        const mergedSpots = uniqueStrings([
          ...(Array.isArray(tpl.activities) ? tpl.activities : []),
          ...(idx === templates.length - 1 ? chosenAttractions : []),
        ]);
        const formatted = formatSightseeingBlock(
          tpl.dayTitle || `${d.name} Sightseeing`,
          tpl.summary || d.description,
          mergedSpots,
          d.seasonal_advisory
        );
        candidateBlocks.push({
          destName: d.name,
          title: tpl.dayTitle || `${d.name} Sightseeing`,
          description: formatted.description,
          activities: formatted.activities,
          seasonalNote: formatted.seasonalNote,
        });
      });
    } else {
      const formatted = formatSightseeingBlock(
        `${d.name} Sightseeing`,
        d.description,
        chosenAttractions.length > 0 ? chosenAttractions : [d.name],
        d.seasonal_advisory
      );
      candidateBlocks.push({
        destName: d.name,
        title: `${d.name} Full-Day Sightseeing`,
        description: formatted.description,
        activities: formatted.activities,
        seasonalNote: formatted.seasonalNote,
      });
    }
  }

  const firstDest = dests[0];
  const lastDest = dests[dests.length - 1] || firstDest;
  const firstAttractions = firstDest ? resolveSpotsForDest(firstDest).slice(0, 2) : [];
  const arrivalDriveTime = firstDest ? estimateTransferDuration(pickup, firstDest.name) : '';

  const DAY_EXCURSION_NAMES = [
    'tsomgo',
    'baba mandir',
    'nathula',
    'yumthang',
    'gurudongmar',
    'tiger hill',
    'batasia',
    'ghoom',
  ];
  const isSameDayExcursion = (placeName: string): boolean =>
    DAY_EXCURSION_NAMES.some((kw) => placeName.toLowerCase().includes(kw));

  const result: ItineraryDay[] = [];

  // Day 1: Arrival & transfer to first destination
  const arrivalHighlights = uniqueStrings([
    `Pickup from ${pickup}`,
    firstDest ? `Cab drive to ${firstDest.name} (${arrivalDriveTime})` : 'Transfer to hotel',
    'Hotel Check-in',
    ...firstAttractions,
  ]);
  result.push({
    dayNumber: 1,
    dateLabel: addDaysToIso(params.startDate, 0),
    title: firstDest
      ? `Pickup at ${pickup} & Transfer to ${firstDest.name} (${arrivalDriveTime})`
      : `Pickup at ${pickup}`,
    location: firstDest ? firstDest.name : pickup,
    description: firstDest
      ? `Welcome! Our driver will pick you up from ${pickup} and drive you to ${firstDest.name} (${arrivalDriveTime}). Check into your hotel and relax.${firstAttractions.length > 0 ? ` In the evening, if time allows, visit ${firstAttractions.join(', ')}.` : ''}`
      : `Our driver will pick you up from ${pickup} and drop you at your hotel.`,
    activities: arrivalHighlights,
    seasonalNote: firstDest?.seasonal_advisory || '',
  });

  // Track where the traveller is currently staying so every inter-city transfer is clearly mentioned
  let currentStayHub = firstDest?.name || pickup;

  // Middle Days (Day 2 to Day N-1): Distribute candidateBlocks with explicit transfer steps & drive times
  const middleCount = totalDays - 2;
  if (middleCount > 0) {
    const sightseeingPool = candidateBlocks.filter((b, idx) => {
      const lower = b.title.toLowerCase();
      if (idx === 0 && (lower.startsWith('arrival') || lower.includes('arrival &'))) {
        return candidateBlocks.length <= middleCount;
      }
      return true;
    });
    const pool = sightseeingPool.length > 0 ? sightseeingPool : candidateBlocks;

    const formatMiddleBlock = (block: CandidateBlock) => {
      if (!currentStayHub || block.destName.toLowerCase() === currentStayHub.toLowerCase()) {
        return {
          title: block.title,
          description: block.description,
          activities: [...block.activities],
        };
      }

      const driveTime = estimateTransferDuration(currentStayHub, block.destName);
      if (isSameDayExcursion(block.destName)) {
        return {
          title: `${currentStayHub} to ${block.destName} Day Excursion (${driveTime})`,
          description: `After breakfast, drive from ${currentStayHub} to ${block.destName} (${driveTime}). ${block.description} Return to ${currentStayHub} by evening for overnight stay.`,
          activities: uniqueStrings([`Drive from ${currentStayHub} (${driveTime})`, ...block.activities, `Return to ${currentStayHub}`]),
        };
      }

      const prevHub = currentStayHub;
      currentStayHub = block.destName;
      return {
        title: `Transfer from ${prevHub} to ${block.destName} (${driveTime}) & Sightseeing`,
        description: `After breakfast, check out from your hotel in ${prevHub} and drive to ${block.destName} by private cab (${driveTime}). Check into your hotel in ${block.destName}. ${block.description}`,
        activities: uniqueStrings([
          `Transfer ${prevHub} → ${block.destName} (${driveTime})`,
          'Hotel Check-in',
          ...block.activities,
        ]),
      };
    };

    for (let i = 0; i < middleCount; i++) {
      const dayNum = i + 2;
      if (pool.length === 0) {
        result.push({
          dayNumber: dayNum,
          dateLabel: addDaysToIso(params.startDate, dayNum - 1),
          title: `${currentStayHub} Local Sightseeing`,
          location: currentStayHub || 'Destination',
          description: `After breakfast, go for local sightseeing around ${currentStayHub || 'town'} and return to your hotel for overnight stay.`,
          activities: ['Morning sightseeing', 'Evening free time'],
          seasonalNote: 'Subject to local weather and road conditions.',
        });
        continue;
      }

      if (i < pool.length && !(i === middleCount - 1 && pool.length > middleCount)) {
        const block = pool[i];
        const formattedDay = formatMiddleBlock(block);
        result.push({
          dayNumber: dayNum,
          dateLabel: addDaysToIso(params.startDate, dayNum - 1),
          title: formattedDay.title,
          location: block.destName,
          description: formattedDay.description,
          activities: formattedDay.activities,
          seasonalNote: block.seasonalNote,
        });
      } else if (i === middleCount - 1 && pool.length > middleCount) {
        const remaining = pool.slice(i);
        const firstRem = remaining[0];
        const lastOvernight = [...remaining].reverse().find((r) => !isSameDayExcursion(r.destName)) || firstRem;
        const needTransfer =
          currentStayHub &&
          firstRem &&
          firstRem.destName.toLowerCase() !== currentStayHub.toLowerCase();
        const driveTime = needTransfer
          ? estimateTransferDuration(currentStayHub, firstRem.destName)
          : '';
        const prevHub = currentStayHub;
        if (lastOvernight && !isSameDayExcursion(lastOvernight.destName)) {
          currentStayHub = lastOvernight.destName;
        }

        const combinedTitles = uniqueStrings(remaining.map((r) => r.destName)).join(' & ');
        const combinedActivities = uniqueStrings([
          ...(needTransfer ? [`Transfer ${prevHub} → ${firstRem.destName} (${driveTime})`] : []),
          ...remaining.flatMap((r) => r.activities),
        ]);
        const transferPrefix = needTransfer
          ? `After breakfast, check out from ${prevHub} and drive towards ${firstRem.destName} (${driveTime}). `
          : '';
        const combinedDesc =
          transferPrefix + remaining.map((r) => `${r.title}: ${r.description}`).join(' ');
        const combinedNotes = uniqueStrings(remaining.map((r) => r.seasonalNote)).join(' ');
        result.push({
          dayNumber: dayNum,
          dateLabel: addDaysToIso(params.startDate, dayNum - 1),
          title: needTransfer
            ? `Transfer from ${prevHub} to ${combinedTitles} (${driveTime})`
            : `${combinedTitles} Sightseeing`,
          location: combinedTitles,
          description: combinedDesc,
          activities: combinedActivities,
          seasonalNote: combinedNotes,
        });
      } else {
        const hub = dests[i % dests.length] || firstDest;
        const hubName = hub?.name || currentStayHub || 'Local';
        const needTransfer =
          currentStayHub && hubName.toLowerCase() !== currentStayHub.toLowerCase();
        const driveTime = needTransfer ? estimateTransferDuration(currentStayHub, hubName) : '';
        const prevHub = currentStayHub;
        if (needTransfer && !isSameDayExcursion(hubName)) {
          currentStayHub = hubName;
        }
        const hubSpots = hub ? resolveSpotsForDest(hub) : [];
        const formatted = formatSightseeingBlock(
          `${hubName} Sightseeing & Relax Time`,
          needTransfer
            ? `After breakfast, check out from ${prevHub} and drive to ${hubName} (${driveTime}). After hotel check-in, explore local viewpoints and markets.`
            : `Enjoy a relaxed morning after breakfast. Explore nearby viewpoints, local markets, and cafes in ${hubName}.`,
          hubSpots,
          hub?.seasonal_advisory
        );
        result.push({
          dayNumber: dayNum,
          dateLabel: addDaysToIso(params.startDate, dayNum - 1),
          title: needTransfer
            ? `Transfer from ${prevHub} to ${hubName} (${driveTime})`
            : `${hubName} Free Time & Local Tour`,
          location: hubName,
          description: formatted.description,
          activities: formatted.activities,
          seasonalNote: formatted.seasonalNote,
        });
      }
    }
  }

  // Final Day: Departure with exact drop transfer timing
  const finalStayCity = currentStayHub || lastDest?.name || 'your hotel';
  const dropDriveTime = estimateTransferDuration(finalStayCity, drop);
  result.push({
    dayNumber: totalDays,
    dateLabel: addDaysToIso(params.startDate, totalDays - 1),
    title: lastDest
      ? `Check-out from ${finalStayCity} & Drop at ${drop} (${dropDriveTime})`
      : `Drop at ${drop} (${dropDriveTime})`,
    location: drop,
    description: `After breakfast, check out from your hotel in ${finalStayCity}. Our private cab will drop you at ${drop} (${dropDriveTime}) for your flight or train home.`,
    activities: [
      'Breakfast & Hotel Check-out',
      `Cab drop from ${finalStayCity} to ${drop} (${dropDriveTime})`,
    ],
    seasonalNote: 'Please start early enough to keep comfortable buffer time before your flight or train.',
  });

  return result;
}
