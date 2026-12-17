import { ApiError, apiRequest } from './api';
import type { ItineraryDay } from '../types';

export interface AiQuotationInput {
  destinations: string[];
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
}

export interface AiQuotationResult {
  itinerary: ItineraryDay[];
  inclusions: string;
  exclusions: string;
  whatsappPitch: string;
  modelUsed: string;
  source?: 'server' | 'browser';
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

function buildClientGeminiPrompt(input: AiQuotationInput): string {
  return `You are a senior Indian travel agency tour planner writing a polished quotation for "${input.agencyName || 'Super Travel Agency'}".
Create a realistic, practical, client-ready tour package itinerary in strict JSON ONLY.

Trip Parameters:
- Client Name: ${input.clientName || 'Valued Guest'}
- Destinations: ${input.destinations.join(', ')}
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
- Do NOT invent rupee package prices (pricing is computed by the CRM calculator).
- Mention genuine realistic local sightseeing points and realistic driving times.`;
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

export async function generateAiQuotationDraft(
  input: AiQuotationInput,
  overrideLocalKey?: string
): Promise<AiQuotationResult> {
  const localKey = (overrideLocalKey || getSavedLocalGeminiKey()).trim();

  try {
    const res = await apiRequest<AiQuotationResult>('/api/ai/generate-quotation', {
      method: 'POST',
      timeoutMs: 45000,
      body: JSON.stringify(input),
    });
    return { ...res, source: 'server' };
  } catch (err) {
    const isMissingBackendKey =
      err instanceof ApiError &&
      (Boolean(err.data?.missingGeminiKey) ||
        err.status === 503 ||
        err.status === 404 ||
        /GEMINI_API_KEY/i.test(err.message));

    if (isMissingBackendKey) {
      if (localKey) {
        return generateViaBrowserGemini(localKey, input);
      }
      throw new MissingGeminiKeyError(
        err instanceof ApiError ? err.message : 'Server GEMINI_API_KEY is not configured.'
      );
    }

    // If user explicitly supplied a local key after server failure, allow direct fallback unless it was a 400 validation error
    if (localKey && (!(err instanceof ApiError) || err.status >= 500 || err.status === 0)) {
      return generateViaBrowserGemini(localKey, input);
    }

    throw err;
  }
}
