import { ApiError, apiRequest, getGasApiUrl } from './api';
import { generateDraftItinerary } from './itinerary';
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
  return `You are a senior Indian travel agency tour planner writing a polished quotation for "${input.agencyName || 'Super Travel Agency'}".
Create a realistic, practical, client-ready tour package itinerary in strict JSON ONLY.

Trip Parameters:
- Client Name: ${input.clientName || 'Valued Guest'}
- Destinations: ${input.destinations.join(', ')}
- Selected Sightseeing Spots: ${sightseeingSummary || 'Standard highlights per destination'}
- Duration: ${input.nights} Nights / ${input.days} Days (${input.startDate || 'TBD'} to ${input.endDate || 'TBD'})
- Travellers: ${input.adults} Adults, ${input.children} Children
- Trip Style: ${input.tripStyle || 'Family & Sightseeing'}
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
- Strictly cover the Selected Sightseeing Spots specified above.
- Do NOT invent rupee package prices (pricing is computed by the CRM calculator).
- Mention genuine realistic local sightseeing points and realistic driving times.`;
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
  const destTitle = input.destinations.join(' • ');

  const inclusions = [
    `Accommodation for ${input.nights} Night${input.nights === 1 ? '' : 's'} at selected hotels (${input.hotelsSummary || 'double/triple sharing basis'})`,
    `Private vehicle (${input.vehiclesSummary || 'dedicated cab'}) for pickup from ${input.pickupLocation || 'arrival hub'}, sightseeing, and drop at ${input.dropLocation || 'departure hub'}`,
    `Sightseeing transfers covering ${destTitle}${highlightList ? ` (${highlightList})` : ''}`,
    `All applicable driver allowances, toll taxes, parking, and fuel charges as per itinerary`,
    `24x7 tour coordination support from ${input.agencyName || 'our travel desk'}`,
  ].join('\n');

  const exclusions = [
    `Airfare, train tickets, or bus fares unless explicitly added in the package`,
    `Monument entry fees, ropeway tickets, boating, camera charges, and personal expenses`,
    `High-altitude / Protected Area / Border permits (e.g. Nathula, North Sikkim, Rohtang, ILP) unless included in pricing`,
    `Room heaters, early check-in / late check-out, and meals not mentioned in hotel plan`,
    `Costs arising from natural weather delays, landslides, or itinerary extensions`,
  ].join('\n');

  const whatsappPitch = [
    `Namaste ${input.clientName || 'Guest'}! Here is your customized ${input.nights} Nights / ${input.days} Days ${destTitle} tour plan (${input.tripStyle || 'Family & Sightseeing'}) for ${input.adults} Adults${input.children > 0 ? ` + ${input.children} Children` : ''}.`,
    `Route: ${input.pickupLocation || 'Pickup'} → ${input.destinations.join(' → ')} → ${input.dropLocation || 'Drop'}.`,
    highlightList ? `Top Sightseeing Included: ${highlightList}.` : '',
    `Includes comfortable hotel stays, private cab transfers, and full day-by-day sightseeing support. Let us know if you would like any customization!`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    itinerary,
    inclusions,
    exclusions,
    whatsappPitch,
    modelUsed: 'Smart Sightseeing Engine',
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
