import { ApiError, apiRequest, getGasApiUrl } from './api';
import { generateDraftItinerary } from './itinerary';
import { buildRouteTransferSummary } from './routeTransfers';
import type { Destination, ItineraryDay } from '../types';

export interface AiQuotationInput {
  destinations: string[];
  selectedSightseeing?: Record<string, string[]>;
  selectedDestinationObjects?: Destination[];
  nights: number;
  days: number;
  adults: number;
  children: number;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropLocation: string;
  clientName: string;
  tripStyle?: string;
  mealPlan?: string;
  hotelsSummary?: string;
  vehiclesSummary?: string;
  specialRequirements?: string;
  agencyName?: string;
  strictGeminiOnly?: boolean;
}

export interface AiQuotationResult {
  itinerary: ItineraryDay[];
  inclusions: string;
  exclusions: string;
  whatsappPitch: string;
  modelUsed: string;
  source?: 'server' | 'browser' | 'smart-auto';
}

export class MissingGeminiKeyError extends Error {
  missingGeminiKey = true;

  constructor(message = 'Google Gemini API key is not configured yet.') {
    super(message);
    this.name = 'MissingGeminiKeyError';
  }
}

const LOCAL_GEMINI_KEY_STORAGE = 'stp_local_gemini_key';

export function getSavedLocalGeminiKey(): string {
  try {
    return (typeof localStorage !== 'undefined' ? localStorage.getItem(LOCAL_GEMINI_KEY_STORAGE) : '') || '';
  } catch {
    return '';
  }
}

export function saveLocalGeminiKey(key: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const cleaned = key.trim();
    if (cleaned) localStorage.setItem(LOCAL_GEMINI_KEY_STORAGE, cleaned);
    else localStorage.removeItem(LOCAL_GEMINI_KEY_STORAGE);
  } catch {
    // Ignore storage access restriction
  }
}

function cleanText(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function formatSightseeingSummary(input: AiQuotationInput): string {
  const map = input.selectedSightseeing || {};
  const lines = input.destinations
    .map((dest) => {
      const spots = Array.isArray(map[dest]) ? map[dest].map((s) => s.trim()).filter(Boolean) : [];
      return spots.length > 0 ? `${dest}: ${spots.join(', ')}` : '';
    })
    .filter(Boolean);
  return lines.join(' | ');
}

function buildClientGeminiPrompt(input: AiQuotationInput): string {
  const sightseeingSummary = formatSightseeingSummary(input);
  const routeSummary = buildRouteTransferSummary(
    input.pickupLocation,
    input.destinations,
    input.dropLocation
  );
  return `You are a senior Indian travel agency tour planner writing a polished quotation for "${input.agencyName || 'Super Travel Agency'}".
Create a realistic, practical, client-ready tour package itinerary in strict JSON ONLY.

Trip Parameters:
- Client Name: ${input.clientName || 'Valued Guest'}
- Destinations: ${input.destinations.join(', ')}
- Full Route & Transfer Times: ${routeSummary || `${input.pickupLocation} -> ${input.destinations.join(' -> ')} -> ${input.dropLocation}`}
- Selected Sightseeing Spots: ${sightseeingSummary || 'Standard highlights per destination'}
- Duration: ${input.nights} Nights / ${input.days} Days (${input.startDate || 'TBD'} to ${input.endDate || 'TBD'})
- Travellers: ${input.adults} Adults, ${input.children} Children
- Trip Style: ${input.tripStyle || 'Family & Sightseeing'}
- Meal Plan: ${input.mealPlan || 'MAP (Breakfast & Dinner)'}
- Pickup: ${input.pickupLocation || 'Airport / Railway Station'}
- Drop: ${input.dropLocation || 'Airport / Railway Station'}
- Hotels Planned: ${input.hotelsSummary || 'Standard / Deluxe Hotels'}
- Vehicle Planned: ${input.vehiclesSummary || 'Private Cab'}
- Client Notes / Preferences: ${input.specialRequirements || 'None'}

Return ONLY valid JSON with this exact schema:
{
  "itinerary": [
    {
      "dayNumber": 1,
      "dateLabel": "Day 1",
      "title": "Short punchy day heading",
      "location": "Main city/stop for the day",
      "description": "2-3 crisp sentences covering arrival/transfers, scenic highlights, and hotel check-in/overnight stay.",
      "activities": ["Activity 1", "Activity 2", "Activity 3"],
      "seasonalNote": "Practical travel/weather/permit tip for Indian travellers (or empty string)"
    }
  ],
  "inclusions": "Bullet-free multi-line string (5-6 clear inclusions tailored to these destinations & hotels/cabs)",
  "exclusions": "Bullet-free multi-line string (5-6 clear exclusions like airfare/train, personal expenses, optional permits)",
  "whatsappPitch": "Friendly 4-5 line WhatsApp message summarizing the trip highlights without inventing prices."
}

Rules:
- Generate EXACTLY ${input.days} items inside "itinerary", numbered 1 through ${input.days}.
- Write in VERY SIMPLE, clear, normal English that any customer can read and understand easily. Avoid stiff corporate language or complicated words.
- Clearly mention EVERY pickup, city-to-city hotel transfer, and final drop with its approximate travel time (e.g., "Check out from Darjeeling and drive to Kalimpong — approx. 2 to 2.5 hours / 50 km") so the guest knows when and where they are travelling each day.
- Strictly cover the Selected Sightseeing Spots specified above.
- Reflect the selected Meal Plan (${input.mealPlan || 'MAP'}) accurately in the inclusions and WhatsApp message.
- Do NOT invent rupee package prices (pricing is computed by the CRM calculator).`;
}

export function buildSmartAutomaticQuotation(input: AiQuotationInput): AiQuotationResult {
  const destObjects: Destination[] =
    input.selectedDestinationObjects && input.selectedDestinationObjects.length > 0
      ? input.selectedDestinationObjects
      : input.destinations.map((name, idx) => ({
          id: `fallback-${idx}`,
          name,
          state_or_area: '',
          region: 'East India',
          description: `Sightseeing tour covering ${name}.`,
          attractions_json: JSON.stringify(input.selectedSightseeing?.[name] || []),
          recommended_duration: '',
          best_season: '',
          suggested_itinerary_json: '[]',
          travel_distance: '',
          seasonal_advisory: '',
          admin_notes: '',
          is_active: 1,
          created_at: '',
          updated_at: '',
        }));

  const itinerary = generateDraftItinerary({
    days: input.days,
    startDate: input.startDate,
    pickupLocation: input.pickupLocation,
    dropLocation: input.dropLocation,
    selectedDestinations: destObjects,
    selectedSightseeing: input.selectedSightseeing,
  });

  const allPickedSpots = input.destinations.flatMap((dest) => input.selectedSightseeing?.[dest] || []);
  const highlightList = allPickedSpots.slice(0, 6).join(', ');
  const destTitle = input.destinations.join(', ');
  const mealTextMap: Record<string, string> = {
    EP: 'Room Only (No meals included)',
    CP: 'Daily Breakfast Included (CP)',
    MAP: 'Daily Breakfast & Dinner Included (MAP)',
    AP: 'All Meals Included — Breakfast, Lunch & Dinner (AP)',
    AI: 'All Inclusive — All Meals & Snacks (AI)',
  };
  const mealLabel = mealTextMap[input.mealPlan || 'MAP'] || input.mealPlan || 'Daily Breakfast & Dinner (MAP)';

  const inclusions = [
    `Hotel stay for ${input.nights} Night${input.nights === 1 ? '' : 's'} with comfortable rooms (${input.hotelsSummary || 'double or triple sharing'})`,
    `Meal Plan: ${mealLabel}`,
    `Private cab (${input.vehiclesSummary || 'dedicated AC/Hill cab'}) for pickup from ${input.pickupLocation || 'arrival point'}, all sightseeing, and drop at ${input.dropLocation || 'departure point'}`,
    `Local sightseeing covering ${destTitle}${highlightList ? ` (${highlightList})` : ''}`,
    `Driver allowance, fuel charges, road tolls, and parking fees included`,
    `Full phone & WhatsApp support from ${input.agencyName || 'our team'} throughout your trip`,
  ].join('\n');

  const exclusions = [
    `Flight, train, or bus tickets (unless added separately)`,
    `Entry tickets for monuments, parks, ropeways, boating, and camera charges`,
    `Special permit charges or local union cab fees (for places like Nathula, North Sikkim, Rohtang, or ILP) unless listed in price`,
    `Room heaters, early check-in, late check-out, and personal expenses like tips, laundry, or extra snacks`,
    `Extra costs caused by bad weather, roadblocks, or flight/train delays`,
  ].join('\n');

  const whatsappPitch = [
    `Hello ${input.clientName || 'Guest'}, here is your simple ${input.nights} Nights / ${input.days} Days ${destTitle} tour plan (${input.tripStyle || 'Family & Sightseeing'}) for ${input.adults} Adults${input.children > 0 ? ` and ${input.children} Children` : ''}.`,
    `Travel Route: ${buildRouteTransferSummary(input.pickupLocation, input.destinations, input.dropLocation) || `${input.pickupLocation || 'Pickup'} to ${input.dropLocation || 'Drop'}`}.`,
    `Meal Plan: ${mealLabel}.`,
    highlightList ? `Main Places Covered: ${highlightList}.` : '',
    `Private cab, clean hotels, and complete sightseeing support are included. Please reply if you want any changes in hotel, cab, or sightseeing!`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    itinerary,
    inclusions,
    exclusions,
    whatsappPitch,
    modelUsed: 'Simple English Plan',
    source: 'smart-auto',
  };
}

async function generateViaBrowserGemini(
  apiKey: string,
  input: AiQuotationInput
): Promise<AiQuotationResult> {
  const prompt = buildClientGeminiPrompt(input);
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  let lastError = 'Gemini API request failed.';

  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.6,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (res.ok) {
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (rawText) {
        const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(cleanedJson) as {
          itinerary?: Array<Partial<ItineraryDay>>;
          inclusions?: string;
          exclusions?: string;
          whatsappPitch?: string;
        };
        const daysCount = Math.min(30, Math.max(1, input.days || 5));
        const itinerary: ItineraryDay[] = Array.isArray(parsed.itinerary)
          ? parsed.itinerary.slice(0, daysCount).map((d, idx) => ({
              dayNumber: idx + 1,
              dateLabel: cleanText(d.dateLabel, 40) || `Day ${idx + 1}`,
              title: cleanText(d.title, 160) || `Day ${idx + 1} Tour`,
              location: cleanText(d.location, 100) || input.destinations[0] || 'Tour Stop',
              description: cleanText(d.description, 1000),
              activities: Array.isArray(d.activities)
                ? d.activities.map((a) => cleanText(a, 140)).filter(Boolean).slice(0, 6)
                : [],
              seasonalNote: cleanText(d.seasonalNote, 240),
            }))
          : [];

        return {
          itinerary,
          inclusions: cleanText(parsed.inclusions, 2000),
          exclusions: cleanText(parsed.exclusions, 2000),
          whatsappPitch: cleanText(parsed.whatsappPitch, 1000),
          modelUsed: model,
          source: 'browser',
        };
      }
    } else {
      const errText = await res.text().catch(() => '');
      lastError = `Gemini (${model}) returned ${res.status}: ${errText.slice(0, 180)}`;
      if (res.status !== 404 && res.status !== 400) break;
    }
  }

  throw new Error(lastError);
}

async function trySameOriginVercelApi(payload: Record<string, unknown>): Promise<AiQuotationResult | null> {
  try {
    const res = await fetch('/api/ai/generate-quotation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as AiQuotationResult;
    if (Array.isArray(data.itinerary) && data.itinerary.length > 0) {
      return { ...data, source: 'server' };
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateAiQuotationDraft(
  input: AiQuotationInput,
  overrideLocalKey?: string
): Promise<AiQuotationResult> {
  const localKey = (overrideLocalKey || getSavedLocalGeminiKey()).trim();

  // Strip UI-only helper objects before sending to API endpoints
  const apiPayload: Record<string, unknown> = {
    destinations: input.destinations,
    selectedSightseeing: input.selectedSightseeing,
    nights: input.nights,
    days: input.days,
    adults: input.adults,
    children: input.children,
    startDate: input.startDate,
    endDate: input.endDate,
    pickupLocation: input.pickupLocation,
    dropLocation: input.dropLocation,
    clientName: input.clientName,
    tripStyle: input.tripStyle,
    mealPlan: input.mealPlan,
    hotelsSummary: input.hotelsSummary,
    vehiclesSummary: input.vehiclesSummary,
    specialRequirements: input.specialRequirements,
    agencyName: input.agencyName,
  };

  try {
    const res = await apiRequest<AiQuotationResult>('/api/ai/generate-quotation', {
      method: 'POST',
      timeoutMs: 35000,
      body: JSON.stringify(apiPayload),
    });
    return { ...res, source: 'server' };
  } catch (err) {
    // If GAS backend does not have the route or GEMINI_API_KEY configured yet, also check same-origin Vercel API
    if (getGasApiUrl()) {
      const vercelRes = await trySameOriginVercelApi(apiPayload);
      if (vercelRes) return vercelRes;
    }

    // If user saved a browser-local Gemini key, call Gemini REST directly
    if (localKey) {
      try {
        return await generateViaBrowserGemini(localKey, input);
      } catch (browserErr) {
        if (input.strictGeminiOnly) throw browserErr;
      }
    }

    const isMissingOrUnavailable =
      err instanceof ApiError &&
      (Boolean(err.data?.missingGeminiKey) ||
        err.status === 503 ||
        err.status === 404 ||
        err.status === 500 ||
        err.status === 0 ||
        /Unknown route|GEMINI_API_KEY/i.test(err.message));

    if (input.strictGeminiOnly && isMissingOrUnavailable) {
      throw new MissingGeminiKeyError(
        err instanceof ApiError ? err.message : 'Server GEMINI_API_KEY is not configured.'
      );
    }

    // Never block quotation generation asking for an API key: build complete smart itinerary automatically!
    return buildSmartAutomaticQuotation(input);
  }
}
