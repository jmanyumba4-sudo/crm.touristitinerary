import { apiRequest, ApiError, getGasApiUrl } from './api';
import { PAN_INDIA_DEFAULT_DESTINATIONS } from './panIndiaDestinations';

function trackActivityBg(action: string, details: string) {
  if (!getGasApiUrl()) return;
  apiRequest('/api/activity', {
    method: 'POST',
    body: JSON.stringify({ action, details }),
  }).catch(() => {});
}
import type { ClientExportRow } from './exportExcel';
import type {
  AuthUser,
  Destination,
  ErpBookingLedger,
  ErpExpense,
  ErpPaymentTransaction,
  ErpVendorPayable,
  GstInvoice,
  Hotel,
  HotelBookingLine,
  Inquiry,
  InquiryStatus,
  PricingBreakdown,
  PricingRule,
  Quotation,
  QuotationStatus,
  SavedCustomItinerary,
  StaffIncentivePayout,
  StaffIncentiveRule,
  TourBookingDispatch,
  Vehicle,
  VehicleBookingLine,
  WhatsAppIntegrationConfig,
  WhatsAppMessageLog,
} from '../types';

export interface CompanyWorkspaceData {
  version: 1;
  companyId: string;
  companyName: string;
  updatedAt: string;
  inquiries: Inquiry[];
  quotations: Quotation[];
  hotels: Hotel[];
  vehicles: Vehicle[];
  pricingRules: PricingRule[];
  customDestinations: Destination[];
  whatsappConfig?: WhatsAppIntegrationConfig;
  whatsappLogs?: WhatsAppMessageLog[];
  customItineraries?: SavedCustomItinerary[];
  staffIncentives?: StaffIncentiveRule[];
  staffPayouts?: StaffIncentivePayout[];
  bookingDispatches?: TourBookingDispatch[];
  gstInvoices?: GstInvoice[];
  erpBookings?: ErpBookingLedger[];
  erpVendorPayables?: ErpVendorPayable[];
  erpExpenses?: ErpExpense[];
}

export function createDefaultWhatsAppConfig(companyName = 'Super Travel Agency'): WhatsAppIntegrationConfig {
  const now = new Date().toISOString();
  return {
    is_connected: false,
    connection_mode: 'whatsapp_web',
    business_whatsapp_number: '',
    display_name: companyName,
    cloud_phone_number_id: '',
    cloud_access_token: '',
    default_country_code: '91',
    quote_template:
      'Namaste {client_name}, thank you for contacting {agency_name}! Please find your {nights}N/{days}D tour package quotation ({quote_code}) for {destination} from {start_date} to {end_date}. Total Package: {total_price} ({per_person}/person). Let us know for any changes!',
    hotel_confirmation_template:
      'BOOKING CONFIRMATION ({quote_code})\nDear {hotel_name} Team,\nPlease confirm our guest booking:\n• Guest Name: {client_name} ({total_persons} Pax)\n• Check-in Date: {checkin_date}\n• Check-out Date: {checkout_date}\n• Rooms & Plan: {rooms_summary}\n• Destination: {destination}\nKindly confirm reservation availability and send voucher reply. — {agency_name}',
    driver_confirmation_template:
      'DRIVER DUTY CONFIRMATION ({quote_code})\nNamaste {driver_name},\nYou are booked for tour duty:\n• Tour Dates: {start_date} to {end_date}\n• Guest Name: {client_name} ({total_persons} Pax) | Ph: {client_phone}\n• Vehicle: {vehicle_details}\n• Pickup: {pickup_point} at {pickup_time}\n• Route: {destination}\nPlease confirm duty acceptance & keep vehicle ready. — {agency_name}',
    gst_invoice_template:
      'Dear {client_name}, your GST Tax Invoice {invoice_number} dated {invoice_date} for {destination} tour is ready.\nTaxable Amount: {taxable_amount}\nGST ({gst_rate}%): {total_tax}\nGrand Total: {grand_total}\nThank you for travelling with {agency_name}!',
    staff_incentive_template:
      'Revenue & Incentive Summary ({month_label})\nStaff Member: {staff_name}\nConfirmed Bookings: {bookings_count}\nConfirmed Revenue Generated: {revenue_amount}\nYour Incentive Rate: {rate_label}\nTotal Incentive Earned: {incentive_amount}\nStatus: {payout_status}\n— {agency_name}',
    updated_at: now,
  };
}

const DB_NAME = 'super_travel_company_vault';
const STORE_NAME = 'workspaces';
const workspaceMemCache = new Map<string, CompanyWorkspaceData>();

export function clearWorkspaceMemoryCache(): void {
  workspaceMemCache.clear();
}

export function prewarmWorkspace(user: AuthUser): void {
  if (!user || !isCompanyDriveMode(user)) return;
  void readWorkspace(user).catch(() => {});
}

function createInitialWorkspace(user: AuthUser): CompanyWorkspaceData {
  const now = new Date().toISOString();
  const defaultVehicles: Vehicle[] = [
    ['veh-hatchback', 'WagonR / Alto / Similar (Hatchback)', 'Hatchback', 4],
    ['veh-sedan', 'Dzire / Etios / Similar (Sedan)', 'Sedan', 4],
    ['veh-suv', 'Bolero / Sumo / Scorpio (Hill SUV)', 'SUV', 7],
    ['veh-innova', 'Toyota Innova (Standard)', 'Innova', 7],
    ['veh-crysta', 'Toyota Innova Crysta', 'Innova Crysta', 7],
    ['veh-tempo', 'Tempo Traveller (12-17 Seater)', 'Tempo Traveller', 14],
  ].map(([id, vehicle_name, category, seating_capacity]) => ({
    id: `${id}-${user.company_id.slice(0, 6)}`,
    vehicle_name: String(vehicle_name),
    category: category as Vehicle['category'],
    seating_capacity: Number(seating_capacity),
    price_per_day: 0,
    price_per_km: 0,
    package_rate: 0,
    applicable_destinations: 'Sikkim, Darjeeling & Pan-India',
    driver_allowance_per_day: 0,
    parking_toll_estimate: 0,
    admin_notes: 'Set your contracted agency rate before quoting.',
    is_active: 1,
    created_at: now,
    updated_at: now,
  }));

  const defaultRules: PricingRule[] = [
    {
      id: 'rule-permit-east',
      rule_name: 'East Sikkim / Tsomgo Permit & Processing',
      rule_type: 'permit',
      destination_scope: 'Tsomgo Lake / Baba Mandir / Nathula',
      calculation_basis: 'per_person',
      amount: 0,
      is_estimate: 1,
      notes: 'Set actual permit & union processing cost.',
      is_active: 1,
      updated_at: now,
    },
    {
      id: 'rule-permit-north',
      rule_name: 'North Sikkim Permit & Processing',
      rule_type: 'permit',
      destination_scope: 'Lachen / Lachung / Gurudongmar',
      calculation_basis: 'per_person',
      amount: 0,
      is_estimate: 1,
      notes: 'Set actual North Sikkim permit fee.',
      is_active: 1,
      updated_at: now,
    },
  ];

  return {
    version: 1,
    companyId: user.company_id,
    companyName: user.company_name,
    updatedAt: now,
    inquiries: [],
    quotations: [],
    hotels: [],
    vehicles: defaultVehicles,
    pricingRules: defaultRules,
    customDestinations: [],
  };
}

let vaultDbPromise: Promise<IDBDatabase> | null = null;

function openVaultDb(): Promise<IDBDatabase> {
  if (vaultDbPromise) return vaultDbPromise;
  vaultDbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'companyId' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onclose = () => {
        vaultDbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      vaultDbPromise = null;
      reject(req.error);
    };
  });
  return vaultDbPromise;
}

export async function readWorkspace(user: AuthUser): Promise<CompanyWorkspaceData> {
  const normalize = (ws: CompanyWorkspaceData): CompanyWorkspaceData => ({
    ...ws,
    whatsappConfig: ws.whatsappConfig || createDefaultWhatsAppConfig(user.company_name),
    whatsappLogs: Array.isArray(ws.whatsappLogs) ? ws.whatsappLogs : [],
    customItineraries: Array.isArray(ws.customItineraries) ? ws.customItineraries : [],
    staffIncentives: Array.isArray(ws.staffIncentives) ? ws.staffIncentives : [],
    staffPayouts: Array.isArray(ws.staffPayouts) ? ws.staffPayouts : [],
    bookingDispatches: Array.isArray(ws.bookingDispatches) ? ws.bookingDispatches : [],
    gstInvoices: Array.isArray(ws.gstInvoices) ? ws.gstInvoices : [],
    erpBookings: Array.isArray(ws.erpBookings) ? ws.erpBookings : [],
    erpVendorPayables: Array.isArray(ws.erpVendorPayables) ? ws.erpVendorPayables : [],
    erpExpenses: Array.isArray(ws.erpExpenses) ? ws.erpExpenses : [],
  });

  const cached = workspaceMemCache.get(user.company_id);
  if (cached) {
    return normalize(cached);
  }

  try {
    const db = await openVaultDb();
    const existing = await new Promise<CompanyWorkspaceData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(user.company_id);
      getReq.onsuccess = () => resolve(getReq.result as CompanyWorkspaceData | undefined);
      getReq.onerror = () => reject(getReq.error);
    });
    if (existing) {
      const normalized = normalize(existing);
      workspaceMemCache.set(user.company_id, normalized);
      return normalized;
    }
    const seeded = normalize(createInitialWorkspace(user));
    await writeWorkspace(seeded);
    return seeded;
  } catch {
    const lsKey = `st_ws_${user.company_id}`;
    const raw = localStorage.getItem(lsKey);
    if (raw) {
      const normalized = normalize(JSON.parse(raw) as CompanyWorkspaceData);
      workspaceMemCache.set(user.company_id, normalized);
      return normalized;
    }
    const seeded = normalize(createInitialWorkspace(user));
    localStorage.setItem(lsKey, JSON.stringify(seeded));
    workspaceMemCache.set(user.company_id, seeded);
    return seeded;
  }
}

export async function writeWorkspace(data: CompanyWorkspaceData): Promise<void> {
  data.updatedAt = new Date().toISOString();
  workspaceMemCache.set(data.companyId, data);
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(data);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
  } catch {
    localStorage.setItem(`st_ws_${data.companyId}`, JSON.stringify(data));
  }
}

function genCode(prefix: string): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = Math.random().toString(16).slice(2, 8).toUpperCase().padEnd(6, '0');
  return `${prefix}-${y}${m}${d}-${suffix}`;
}

export function isCompanyDriveMode(user: AuthUser | null): boolean {
  return Boolean(user && user.storage_mode === 'company_drive');
}

export async function exportWorkspaceJsonFile(user: AuthUser): Promise<void> {
  const ws = await readWorkspace(user);
  const blob = new Blob([JSON.stringify(ws, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  const safeName = user.company_name.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 30);
  a.href = url;
  a.download = `SuperTravel_Drive_Backup_${safeName}_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importWorkspaceJsonFile(user: AuthUser, file: File): Promise<CompanyWorkspaceData> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<CompanyWorkspaceData>;
  if (!Array.isArray(parsed.inquiries) || !Array.isArray(parsed.quotations)) {
    throw new Error('Invalid Super Travel backup JSON file.');
  }
  const current = await readWorkspace(user);
  const merged: CompanyWorkspaceData = {
    ...current,
    inquiries: parsed.inquiries,
    quotations: parsed.quotations,
    hotels: Array.isArray(parsed.hotels) ? parsed.hotels : current.hotels,
    vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : current.vehicles,
    pricingRules: Array.isArray(parsed.pricingRules) ? parsed.pricingRules : current.pricingRules,
    customDestinations: Array.isArray(parsed.customDestinations)
      ? parsed.customDestinations
      : current.customDestinations,
    whatsappConfig: parsed.whatsappConfig || current.whatsappConfig,
    whatsappLogs: Array.isArray(parsed.whatsappLogs) ? parsed.whatsappLogs : current.whatsappLogs,
    customItineraries: Array.isArray(parsed.customItineraries)
      ? parsed.customItineraries
      : current.customItineraries,
    staffIncentives: Array.isArray(parsed.staffIncentives)
      ? parsed.staffIncentives
      : current.staffIncentives,
    staffPayouts: Array.isArray(parsed.staffPayouts) ? parsed.staffPayouts : current.staffPayouts,
    bookingDispatches: Array.isArray(parsed.bookingDispatches)
      ? parsed.bookingDispatches
      : current.bookingDispatches,
    gstInvoices: Array.isArray(parsed.gstInvoices) ? parsed.gstInvoices : current.gstInvoices,
    erpBookings: Array.isArray(parsed.erpBookings) ? parsed.erpBookings : current.erpBookings,
    erpVendorPayables: Array.isArray(parsed.erpVendorPayables)
      ? parsed.erpVendorPayables
      : current.erpVendorPayables,
    erpExpenses: Array.isArray(parsed.erpExpenses) ? parsed.erpExpenses : current.erpExpenses,
    updatedAt: new Date().toISOString(),
  };
  await writeWorkspace(merged);
  return merged;
}

// ==========================================
// UNIFIED CRM DATA SERVICE (D1 or Drive/IDB)
// ==========================================

export async function crmGetDashboard(user: AuthUser) {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{
      kpis: {
        totalClients: number;
        totalInquiries: number;
        totalQuotations: number;
        pendingInquiries: number;
        quotedInquiries: number;
        confirmedBookings: number;
        cancelledInquiries: number;
        confirmedValue: number;
      };
      recentInquiries: Inquiry[];
      dateWiseHistory: Array<{
        quotation_date: string;
        count: number;
        total_quoted_value: number;
        confirmed_count: number;
      }>;
      destinationReport: Array<{
        destination: string;
        quotations: number;
        confirmed: number;
        totalValue: number;
      }>;
    }>('/api/dashboard');
  }

  const ws = await readWorkspace(user);
  const uniquePhones = new Set(ws.inquiries.map((i) => i.phone));
  const confirmedValue = ws.quotations
    .filter((q) => q.status === 'confirmed')
    .reduce((sum, q) => sum + Number(q.quoted_package_price || 0), 0);

  const dateMap = new Map<
    string,
    { quotation_date: string; count: number; total_quoted_value: number; confirmed_count: number }
  >();
  const destMap = new Map<
    string,
    { destination: string; quotations: number; confirmed: number; totalValue: number }
  >();

  for (const q of ws.quotations) {
    const dEntry = dateMap.get(q.quotation_date) || {
      quotation_date: q.quotation_date,
      count: 0,
      total_quoted_value: 0,
      confirmed_count: 0,
    };
    dEntry.count += 1;
    dEntry.total_quoted_value += Number(q.quoted_package_price || 0);
    if (q.status === 'confirmed') dEntry.confirmed_count += 1;
    dateMap.set(q.quotation_date, dEntry);

    for (const dest of Array.from(
      new Set(
        q.destinations_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    )) {
      const destEntry = destMap.get(dest) || { destination: dest, quotations: 0, confirmed: 0, totalValue: 0 };
      destEntry.quotations += 1;
      if (q.status === 'confirmed') destEntry.confirmed += 1;
      destEntry.totalValue += Number(q.quoted_package_price || 0);
      destMap.set(dest, destEntry);
    }
  }

  return {
    kpis: {
      totalClients: uniquePhones.size,
      totalInquiries: ws.inquiries.length,
      totalQuotations: ws.quotations.length,
      pendingInquiries: ws.inquiries.filter((i) => i.status === 'pending').length,
      quotedInquiries: ws.inquiries.filter((i) => i.status === 'quoted').length,
      confirmedBookings: ws.inquiries.filter((i) => i.status === 'confirmed').length,
      cancelledInquiries: ws.inquiries.filter((i) => i.status === 'cancelled').length,
      confirmedValue,
    },
    recentInquiries: ws.inquiries.slice(0, 8),
    dateWiseHistory: Array.from(dateMap.values())
      .sort((a, b) => b.quotation_date.localeCompare(a.quotation_date))
      .slice(0, 14),
    destinationReport: Array.from(destMap.values())
      .sort((a, b) => b.quotations - a.quotations)
      .slice(0, 12),
  };
}

export async function crmListInquiries(
  user: AuthUser,
  filters: { page?: number; limit?: number; q?: string; status?: string; destination?: string; dateFrom?: string; dateTo?: string } = {}
) {
  if (!isCompanyDriveMode(user)) {
    const params = new URLSearchParams({
      page: String(filters.page || 1),
      limit: String(filters.limit || 20),
    });
    if (filters.q) params.set('q', filters.q);
    if (filters.status) params.set('status', filters.status);
    if (filters.destination) params.set('destination', filters.destination);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    return apiRequest<{
      inquiries: Inquiry[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/api/inquiries?${params.toString()}`);
  }

  const ws = await readWorkspace(user);
  let items = [...ws.inquiries];
  const qLower = (filters.q || '').trim().toLowerCase();
  if (qLower) {
    items = items.filter(
      (i) =>
        i.client_name.toLowerCase().includes(qLower) ||
        i.phone.toLowerCase().includes(qLower) ||
        i.inquiry_code.toLowerCase().includes(qLower) ||
        i.destinations_text.toLowerCase().includes(qLower)
    );
  }
  if (filters.status) items = items.filter((i) => i.status === filters.status);
  if (filters.destination) {
    const dl = filters.destination.toLowerCase();
    items = items.filter((i) => i.destinations_text.toLowerCase().includes(dl));
  }
  if (filters.dateFrom) items = items.filter((i) => i.travel_start_date >= filters.dateFrom!);
  if (filters.dateTo) items = items.filter((i) => i.travel_start_date <= filters.dateTo!);

  const page = Math.max(1, filters.page || 1);
  const limit = Math.max(1, filters.limit || 20);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paged = items.slice((page - 1) * limit, page * limit);

  return { inquiries: paged, pagination: { page, limit, total, totalPages } };
}

export async function crmGetInquiry(user: AuthUser, id: string): Promise<{ inquiry: Inquiry }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ inquiry: Inquiry }>(`/api/inquiries/${id}`);
  }
  const ws = await readWorkspace(user);
  const found = ws.inquiries.find((i) => i.id === id);
  if (!found) throw new ApiError('Inquiry not found.', 404);
  return { inquiry: found };
}

export async function crmCreateInquiry(
  user: AuthUser,
  body: Record<string, unknown>
): Promise<{ inquiry: Inquiry }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ inquiry: Inquiry }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  const ws = await readWorkspace(user);
  const dests = Array.isArray(body.destinations) ? body.destinations.map(String) : [];
  const phone = String(body.phone || '').trim();
  const startDate = String(body.travel_start_date || '');
  const dedupeKey = `${phone.replace(/\D/g, '').slice(-10)}|${startDate}|${dests.slice().sort().join(',')}`;

  if (!body.allow_duplicate) {
    const dup = ws.inquiries.find(
      (i) => i.status !== 'cancelled' && `${i.phone.replace(/\D/g, '').slice(-10)}|${i.travel_start_date}|${i.destinations_text.split(',').map((s) => s.trim()).sort().join(',')}` === dedupeKey
    );
    if (dup) {
      throw new ApiError('A similar inquiry already exists.', 409, { duplicate: dup });
    }
  }

  const now = new Date().toISOString();
  const created: Inquiry = {
    id: crypto.randomUUID(),
    inquiry_code: genCode('INQ'),
    client_name: String(body.client_name || ''),
    phone,
    whatsapp: String(body.whatsapp || phone),
    email: String(body.email || ''),
    adults: Number(body.adults || 2),
    children: Number(body.children || 0),
    children_ages: String(body.children_ages || ''),
    travel_start_date: startDate,
    travel_end_date: String(body.travel_end_date || startDate),
    nights: Number(body.nights || 1),
    days: Number(body.days || 2),
    pickup_location: String(body.pickup_location || ''),
    drop_location: String(body.drop_location || ''),
    destinations_json: JSON.stringify(dests),
    destinations_text: dests.join(', '),
    selected_sightseeing_json:
      body.selected_sightseeing && typeof body.selected_sightseeing === 'object'
        ? JSON.stringify(body.selected_sightseeing)
        : undefined,
    meal_plan: String(body.meal_plan || 'MAP'),
    special_requirements: String(body.special_requirements || ''),
    internal_notes: String(body.internal_notes || ''),
    status: 'pending',
    created_by: user.id,
    created_by_name: user.full_name,
    created_at: now,
    updated_at: now,
  };
  ws.inquiries.unshift(created);
  await writeWorkspace(ws);
  trackActivityBg('INQUIRY_CREATED', `${created.inquiry_code} • ${created.destinations_text || 'India'} (${created.nights}N/${created.days}D)`);
  return { inquiry: created };
}

export async function crmUpdateInquiry(
  user: AuthUser,
  id: string,
  body: Record<string, unknown>
): Promise<{ inquiry: Inquiry }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ inquiry: Inquiry }>(`/api/inquiries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }
  const ws = await readWorkspace(user);
  const idx = ws.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) throw new ApiError('Inquiry not found.', 404);
  const dests = Array.isArray(body.destinations) ? body.destinations.map(String) : [];
  const updated: Inquiry = {
    ...ws.inquiries[idx],
    client_name: String(body.client_name || ''),
    phone: String(body.phone || ''),
    whatsapp: String(body.whatsapp || body.phone || ''),
    email: String(body.email || ''),
    adults: Number(body.adults || 2),
    children: Number(body.children || 0),
    children_ages: String(body.children_ages || ''),
    travel_start_date: String(body.travel_start_date || ''),
    travel_end_date: String(body.travel_end_date || ''),
    nights: Number(body.nights || 1),
    days: Number(body.days || 2),
    pickup_location: String(body.pickup_location || ''),
    drop_location: String(body.drop_location || ''),
    destinations_json: JSON.stringify(dests),
    destinations_text: dests.join(', '),
    selected_sightseeing_json:
      body.selected_sightseeing && typeof body.selected_sightseeing === 'object'
        ? JSON.stringify(body.selected_sightseeing)
        : ws.inquiries[idx].selected_sightseeing_json,
    meal_plan: body.meal_plan ? String(body.meal_plan) : ws.inquiries[idx].meal_plan,
    special_requirements: String(body.special_requirements || ''),
    internal_notes: String(body.internal_notes || ''),
    status: (body.status as InquiryStatus) || ws.inquiries[idx].status,
    updated_at: new Date().toISOString(),
  };
  ws.inquiries[idx] = updated;
  await writeWorkspace(ws);
  return { inquiry: updated };
}

export async function crmDeleteInquiry(user: AuthUser, id: string): Promise<void> {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/inquiries/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.inquiries = ws.inquiries.filter((i) => i.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('INQUIRY_DELETED', `Deleted inquiry ${id.slice(0, 8)}`);
}

export async function crmExportInquiries(
  user: AuthUser,
  filters: { q?: string; status?: string; destination?: string; dateFrom?: string; dateTo?: string } = {}
): Promise<{ records: ClientExportRow[] }> {
  if (!isCompanyDriveMode(user)) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.status) params.set('status', filters.status);
    if (filters.destination) params.set('destination', filters.destination);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    return apiRequest<{ records: ClientExportRow[] }>(`/api/inquiries/export?${params.toString()}`);
  }
  const ws = await readWorkspace(user);
  const list = (await crmListInquiries(user, { ...filters, page: 1, limit: 2000 })).inquiries;
  trackActivityBg('EXCEL_EXPORTED', `Exported ${list.length} client inquiry record(s) to Excel`);
  return {
    records: list.map((i) => {
      const latestQ = ws.quotations.find((q) => q.inquiry_id === i.id);
      return {
        inquiry_code: i.inquiry_code,
        client_name: i.client_name,
        phone: i.phone,
        whatsapp: i.whatsapp,
        email: i.email,
        destinations_text: i.destinations_text,
        travel_start_date: i.travel_start_date,
        travel_end_date: i.travel_end_date,
        nights: i.nights,
        days: i.days,
        total_persons: i.adults + i.children,
        latest_quoted_price: latestQ ? latestQ.quoted_package_price : null,
        latest_quotation_date: latestQ ? latestQ.quotation_date : null,
        latest_quotation_status: latestQ ? latestQ.status : null,
        status: i.status,
        internal_notes: i.internal_notes,
      };
    }),
  };
}

// HOTELS
export async function crmListHotels(user: AuthUser, filters: { q?: string; category?: string; activeOnly?: boolean } = {}) {
  if (!isCompanyDriveMode(user)) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('category', filters.category);
    if (filters.activeOnly) params.set('activeOnly', 'true');
    return apiRequest<{ hotels: Hotel[] }>(`/api/hotels?${params.toString()}`);
  }
  const ws = await readWorkspace(user);
  let items = [...ws.hotels];
  if (filters.activeOnly) items = items.filter((h) => h.is_active === 1);
  if (filters.category) items = items.filter((h) => h.category === filters.category);
  if (filters.q) {
    const ql = filters.q.toLowerCase();
    items = items.filter(
      (h) =>
        h.name.toLowerCase().includes(ql) ||
        h.destination_name.toLowerCase().includes(ql) ||
        h.room_type.toLowerCase().includes(ql)
    );
  }
  return { hotels: items };
}

export async function crmSaveHotel(user: AuthUser, form: Record<string, unknown>, id?: string) {
  if (!isCompanyDriveMode(user)) {
    return apiRequest(id ? `/api/hotels/${id}` : '/api/hotels', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(form),
    });
  }
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const row: Hotel = {
    id: id || crypto.randomUUID(),
    name: String(form.name || ''),
    destination_id: (form.destination_id as string) || null,
    destination_name: String(form.destination_name || ''),
    category: (form.category as Hotel['category']) || 'Standard',
    room_type: String(form.room_type || ''),
    price_per_room_night: Number(form.price_per_room_night || 0),
    max_occupancy: Number(form.max_occupancy || 2),
    meal_plan: String(form.meal_plan || 'CP'),
    contact_details: String(form.contact_details || ''),
    admin_notes: String(form.admin_notes || ''),
    is_active: form.is_active === false ? 0 : 1,
    created_at: now,
    updated_at: now,
  };
  const idx = ws.hotels.findIndex((h) => h.id === row.id);
  if (idx >= 0) ws.hotels[idx] = { ...ws.hotels[idx], ...row, created_at: ws.hotels[idx].created_at };
  else ws.hotels.unshift(row);
  await writeWorkspace(ws);
  return { hotel: row };
}

export async function crmDeleteHotel(user: AuthUser, id: string) {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/hotels/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.hotels = ws.hotels.filter((h) => h.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('HOTEL_DELETED', `Deleted hotel ${id.slice(0, 8)}`);
}

// VEHICLES
export async function crmListVehicles(user: AuthUser, filters: { q?: string; category?: string; activeOnly?: boolean } = {}) {
  if (!isCompanyDriveMode(user)) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('category', filters.category);
    if (filters.activeOnly) params.set('activeOnly', 'true');
    return apiRequest<{ vehicles: Vehicle[] }>(`/api/vehicles?${params.toString()}`);
  }
  const ws = await readWorkspace(user);
  let items = [...ws.vehicles];
  if (filters.activeOnly) items = items.filter((v) => v.is_active === 1);
  if (filters.category) items = items.filter((v) => v.category === filters.category);
  if (filters.q) {
    const ql = filters.q.toLowerCase();
    items = items.filter(
      (v) =>
        v.vehicle_name.toLowerCase().includes(ql) ||
        v.category.toLowerCase().includes(ql) ||
        v.applicable_destinations.toLowerCase().includes(ql)
    );
  }
  return { vehicles: items };
}

export async function crmSaveVehicle(user: AuthUser, form: Record<string, unknown>, id?: string) {
  if (!isCompanyDriveMode(user)) {
    return apiRequest(id ? `/api/vehicles/${id}` : '/api/vehicles', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(form),
    });
  }
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const row: Vehicle = {
    id: id || crypto.randomUUID(),
    vehicle_name: String(form.vehicle_name || ''),
    category: (form.category as Vehicle['category']) || 'SUV',
    seating_capacity: Number(form.seating_capacity || 4),
    price_per_day: Number(form.price_per_day || 0),
    price_per_km: Number(form.price_per_km || 0),
    package_rate: Number(form.package_rate || 0),
    applicable_destinations: String(form.applicable_destinations || 'All Destinations'),
    driver_allowance_per_day: Number(form.driver_allowance_per_day || 0),
    parking_toll_estimate: Number(form.parking_toll_estimate || 0),
    admin_notes: String(form.admin_notes || ''),
    is_active: form.is_active === false ? 0 : 1,
    created_at: now,
    updated_at: now,
  };
  const idx = ws.vehicles.findIndex((v) => v.id === row.id);
  if (idx >= 0) ws.vehicles[idx] = { ...ws.vehicles[idx], ...row, created_at: ws.vehicles[idx].created_at };
  else ws.vehicles.unshift(row);
  await writeWorkspace(ws);
  return { vehicle: row };
}

export async function crmDeleteVehicle(user: AuthUser, id: string) {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/vehicles/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.vehicles = ws.vehicles.filter((v) => v.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('VEHICLE_DELETED', `Deleted vehicle ${id.slice(0, 8)}`);
}

// PRICING RULES
export async function crmListPricingRules(user: AuthUser) {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ rules: PricingRule[] }>('/api/pricing-rules');
  }
  const ws = await readWorkspace(user);
  return { rules: ws.pricingRules };
}

export async function crmSavePricingRule(user: AuthUser, form: Record<string, unknown>, id?: string) {
  if (!isCompanyDriveMode(user)) {
    return apiRequest(id ? `/api/pricing-rules/${id}` : '/api/pricing-rules', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(form),
    });
  }
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const row: PricingRule = {
    id: id || crypto.randomUUID(),
    rule_name: String(form.rule_name || ''),
    rule_type: (form.rule_type as PricingRule['rule_type']) || 'permit',
    destination_scope: String(form.destination_scope || 'All'),
    calculation_basis: (form.calculation_basis as PricingRule['calculation_basis']) || 'flat',
    amount: Number(form.amount || 0),
    is_estimate: form.is_estimate === false ? 0 : 1,
    notes: String(form.notes || ''),
    is_active: form.is_active === false ? 0 : 1,
    updated_at: now,
  };
  const idx = ws.pricingRules.findIndex((r) => r.id === row.id);
  if (idx >= 0) ws.pricingRules[idx] = row;
  else ws.pricingRules.unshift(row);
  await writeWorkspace(ws);
  return { rule: row };
}

export async function crmDeletePricingRule(user: AuthUser, id: string) {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/pricing-rules/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.pricingRules = ws.pricingRules.filter((r) => r.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('PRICING_RULE_DELETED', `Deleted pricing rule ${id.slice(0, 8)}`);
}

// QUOTATIONS
export async function crmListQuotations(
  user: AuthUser,
  filters: { page?: number; limit?: number; q?: string; status?: string; dateFrom?: string; dateTo?: string } = {}
) {
  if (!isCompanyDriveMode(user)) {
    const params = new URLSearchParams({
      page: String(filters.page || 1),
      limit: String(filters.limit || 20),
    });
    if (filters.q) params.set('q', filters.q);
    if (filters.status) params.set('status', filters.status);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    return apiRequest<{
      quotations: Quotation[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/api/quotations?${params.toString()}`);
  }

  const ws = await readWorkspace(user);
  let items = [...ws.quotations];
  const ql = (filters.q || '').trim().toLowerCase();
  if (ql) {
    items = items.filter(
      (q) =>
        q.client_name.toLowerCase().includes(ql) ||
        q.phone.toLowerCase().includes(ql) ||
        q.quotation_code.toLowerCase().includes(ql) ||
        q.destinations_text.toLowerCase().includes(ql)
    );
  }
  if (filters.status) items = items.filter((q) => q.status === filters.status);
  if (filters.dateFrom) items = items.filter((q) => q.quotation_date >= filters.dateFrom!);
  if (filters.dateTo) items = items.filter((q) => q.quotation_date <= filters.dateTo!);

  const page = Math.max(1, filters.page || 1);
  const limit = Math.max(1, filters.limit || 20);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    quotations: items.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, totalPages },
  };
}

export async function crmGetQuotation(user: AuthUser, id: string): Promise<{ quotation: Quotation }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ quotation: Quotation }>(`/api/quotations/${id}`);
  }
  const ws = await readWorkspace(user);
  const found = ws.quotations.find((q) => q.id === id);
  if (!found) throw new ApiError('Quotation not found.', 404);
  return { quotation: found };
}

export async function crmSaveQuotation(
  user: AuthUser,
  body: Record<string, unknown>,
  editingId?: string
): Promise<{ quotation: Quotation }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ quotation: Quotation }>(
      editingId ? `/api/quotations/${editingId}` : '/api/quotations',
      {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      }
    );
  }

  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const existing = editingId ? ws.quotations.find((q) => q.id === editingId) : undefined;
  const adults = Number(body.adults || 2);
  const children = Number(body.children || 0);
  const totalPersons = Math.max(1, adults + children);

  const row: Quotation = {
    id: existing ? existing.id : crypto.randomUUID(),
    quotation_code: existing ? existing.quotation_code : genCode('QTN'),
    inquiry_id: (body.inquiry_id as string) || existing?.inquiry_id || null,
    inquiry_code: String(body.inquiry_code || existing?.inquiry_code || ''),
    quotation_date: String(body.quotation_date || now.slice(0, 10)),
    client_name: String(body.client_name || ''),
    phone: String(body.phone || ''),
    whatsapp: String(body.whatsapp || body.phone || ''),
    email: String(body.email || ''),
    destinations_text: String(body.destinations_text || ''),
    travel_start_date: String(body.travel_start_date || ''),
    travel_end_date: String(body.travel_end_date || ''),
    nights: Number(body.nights || 1),
    days: Number(body.days || 2),
    adults,
    children,
    total_persons: totalPersons,
    pickup_location: String(body.pickup_location || ''),
    drop_location: String(body.drop_location || ''),
    hotel_summary_json: JSON.stringify(body.hotel_summary || []),
    vehicle_summary_json: JSON.stringify(body.vehicle_summary || []),
    itinerary_json: JSON.stringify(body.itinerary || []),
    pricing_breakdown_json: JSON.stringify(body.pricing_breakdown || {}),
    inclusions: String(body.inclusions || ''),
    exclusions: String(body.exclusions || ''),
    terms_and_conditions: String(body.terms_and_conditions || ''),
    quoted_package_price: Number(body.quoted_package_price || 0),
    per_person_price: Number(body.per_person_price || 0),
    status: (body.status as QuotationStatus) || 'sent',
    internal_notes: String(body.internal_notes || ''),
    pdf_template: String(body.pdf_template || existing?.pdf_template || 'classic-teal'),
    assigned_staff_id: String(body.assigned_staff_id || existing?.assigned_staff_id || user.id),
    assigned_staff_name: String(
      body.assigned_staff_name || existing?.assigned_staff_name || user.full_name
    ),
    created_by: existing?.created_by || user.id,
    created_by_name: existing?.created_by_name || user.full_name,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  if (existing) {
    const idx = ws.quotations.findIndex((q) => q.id === existing.id);
    ws.quotations[idx] = row;
  } else {
    ws.quotations.unshift(row);
  }

  if (row.status === 'confirmed') {
    ensureDispatchForQuotationInWorkspace(ws, row, user.company_name);
  }

  if (row.inquiry_id) {
    const inqIdx = ws.inquiries.findIndex((i) => i.id === row.inquiry_id);
    if (inqIdx >= 0 && ws.inquiries[inqIdx].status !== 'confirmed') {
      ws.inquiries[inqIdx].status =
        row.status === 'confirmed' ? 'confirmed' : row.status === 'cancelled' ? 'cancelled' : 'quoted';
      ws.inquiries[inqIdx].updated_at = now;
    }
  }

  await writeWorkspace(ws);
  trackActivityBg(
    editingId ? 'QUOTATION_UPDATED' : 'QUOTATION_CREATED',
    `${row.quotation_code} • ${row.destinations_text || 'India'} (${row.nights}N/${row.days}D)`
  );
  return { quotation: row };
}

function buildDefaultDispatchFromQuotation(
  q: Quotation,
  companyName: string
): TourBookingDispatch {
  let hotels: HotelBookingLine[] = [];
  let vehicles: VehicleBookingLine[] = [];
  try {
    hotels = JSON.parse(q.hotel_summary_json || '[]') as HotelBookingLine[];
  } catch {
    hotels = [];
  }
  try {
    vehicles = JSON.parse(q.vehicle_summary_json || '[]') as VehicleBookingLine[];
  } catch {
    vehicles = [];
  }

  const firstHotel = hotels[0];
  const hotelName =
    hotels.length > 0
      ? hotels.map((h) => h.hotelName).filter(Boolean).join(' / ')
      : `${q.destinations_text || 'Tour'} Partner Hotel`;
  const roomsSummary = firstHotel
    ? `${firstHotel.rooms} Room(s) • ${firstHotel.roomType || 'Standard'} • ${firstHotel.mealPlan || 'MAP'} (${q.nights} Nights)`
    : `${q.nights} Night(s) Stay`;

  const vehicleDetails =
    vehicles.length > 0
      ? vehicles.map((v) => `${v.vehicleName} (${v.category}, ${v.seatingCapacity} Seater)`).join(' / ')
      : 'Tour Cab';

  const startDate = q.travel_start_date || new Date().toISOString().slice(0, 10);
  const endDate = q.travel_end_date || startDate;

  return {
    id: `disp-${q.id}`,
    quotation_id: q.id,
    quotation_code: q.quotation_code,
    client_name: q.client_name,
    client_phone: q.whatsapp || q.phone,
    destinations_text: q.destinations_text || 'India Tour',
    tour_start_date: startDate,
    tour_end_date: endDate,
    total_persons: q.total_persons || q.adults + q.children,
    hotel_name: hotelName,
    hotel_phone: '',
    hotel_rooms_summary: roomsSummary,
    hotel_checkin_date: startDate,
    hotel_checkout_date: endDate,
    hotel_confirmation_message:
      `BOOKING CONFIRMATION (${q.quotation_code})\n` +
      `Dear ${hotelName} Team,\n` +
      `You are booked for our guest stay on the dates below:\n` +
      `• Check-in Date: ${startDate}\n` +
      `• Check-out Date: ${endDate}\n` +
      `• Guest Name: ${q.client_name} (${q.total_persons || q.adults + q.children} Pax)\n` +
      `• Rooms & Meal Plan: ${roomsSummary}\n` +
      `• Tour Circuit: ${q.destinations_text}\n` +
      `Please confirm room blocking & reply with booking confirmation. Thank you!\n— ${companyName}`,
    driver_name: '',
    driver_phone: '',
    vehicle_details: vehicleDetails,
    pickup_point: q.pickup_location || 'Airport / Railway Station',
    pickup_time: '09:00 AM',
    driver_confirmation_message:
      `DRIVER DUTY CONFIRMATION (${q.quotation_code})\n` +
      `Namaste Driver Ji,\n` +
      `You have been booked for the following tour dates:\n` +
      `• Tour Duty Dates: ${startDate} to ${endDate}\n` +
      `• Guest Name: ${q.client_name} (${q.total_persons || q.adults + q.children} Pax) | Guest Ph: ${q.whatsapp || q.phone}\n` +
      `• Vehicle Assigned: ${vehicleDetails}\n` +
      `• Pickup Point: ${q.pickup_location || 'Pickup'} (09:00 AM)\n` +
      `• Route: ${q.destinations_text}\n` +
      `Please confirm availability for ${startDate} to ${endDate}. Thank you!\n— ${companyName}`,
    updated_at: new Date().toISOString(),
  };
}

function ensureDispatchForQuotationInWorkspace(
  ws: CompanyWorkspaceData,
  q: Quotation,
  companyName: string
): void {
  const list = ws.bookingDispatches || [];
  const exists = list.some((d) => d.quotation_id === q.id);
  if (!exists) {
    list.unshift(buildDefaultDispatchFromQuotation(q, companyName));
    ws.bookingDispatches = list;
  }
}

export async function crmUpdateQuotationStatus(
  user: AuthUser,
  id: string,
  status: QuotationStatus
): Promise<void> {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/quotations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (status === 'confirmed') {
      try {
        const res = await crmGetQuotation(user, id);
        const ws = await readWorkspace(user);
        ensureDispatchForQuotationInWorkspace(ws, res.quotation, user.company_name);
        await writeWorkspace(ws);
      } catch {
        // Non-fatal
      }
    }
    return;
  }
  const ws = await readWorkspace(user);
  const idx = ws.quotations.findIndex((q) => q.id === id);
  if (idx === -1) throw new ApiError('Quotation not found.', 404);
  ws.quotations[idx].status = status;
  ws.quotations[idx].updated_at = new Date().toISOString();
  if (status === 'confirmed') {
    ensureDispatchForQuotationInWorkspace(ws, ws.quotations[idx], user.company_name);
  }
  if (ws.quotations[idx].inquiry_id && (status === 'confirmed' || status === 'cancelled')) {
    const inqIdx = ws.inquiries.findIndex((i) => i.id === ws.quotations[idx].inquiry_id);
    if (inqIdx >= 0) {
      ws.inquiries[inqIdx].status = status;
    }
  }
  await writeWorkspace(ws);
  trackActivityBg('QUOTATION_STATUS', `${ws.quotations[idx].quotation_code} -> ${status}`);
}

export async function crmDeleteQuotation(user: AuthUser, id: string): Promise<void> {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/quotations/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.quotations = ws.quotations.filter((q) => q.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('QUOTATION_DELETED', `Deleted quotation ${id.slice(0, 8)}`);
}

function filterAndDedupeDestinations(
  items: Destination[],
  filters: { region?: string; q?: string; activeOnly?: boolean }
): Destination[] {
  const seen = new Set<string>();
  const out: Destination[] = [];
  const ql = (filters.q || '').trim().toLowerCase();

  for (const d of items) {
    const key = d.name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    if (filters.activeOnly && d.is_active !== 1) continue;
    if (filters.region && d.region !== filters.region) continue;
    if (
      ql &&
      !d.name.toLowerCase().includes(ql) &&
      !d.state_or_area.toLowerCase().includes(ql) &&
      !d.description.toLowerCase().includes(ql)
    ) {
      continue;
    }
    out.push(d);
  }
  return out;
}

// DESTINATIONS (Global Pan-India Catalog + Company Custom Destinations)
export async function crmListDestinations(
  user: AuthUser,
  filters: { region?: string; q?: string; activeOnly?: boolean } = {}
): Promise<{ destinations: Destination[] }> {
  if (isCompanyDriveMode(user)) {
    const ws = await readWorkspace(user);
    const merged = [...(ws.customDestinations || []), ...PAN_INDIA_DEFAULT_DESTINATIONS];
    return { destinations: filterAndDedupeDestinations(merged, filters) };
  }

  const params = new URLSearchParams();
  if (filters.region) params.set('region', filters.region);
  if (filters.q) params.set('q', filters.q);
  if (filters.activeOnly) params.set('activeOnly', 'true');

  try {
    const res = await apiRequest<{ destinations: Destination[] }>(
      `/api/destinations?${params.toString()}`
    );
    const serverDests = Array.isArray(res.destinations) ? res.destinations : [];
    const merged = [...serverDests, ...PAN_INDIA_DEFAULT_DESTINATIONS];
    return { destinations: filterAndDedupeDestinations(merged, filters) };
  } catch {
    return {
      destinations: filterAndDedupeDestinations(PAN_INDIA_DEFAULT_DESTINATIONS, filters),
    };
  }
}

export async function crmSaveDestination(
  user: AuthUser,
  payload: Record<string, unknown>,
  id?: string
): Promise<{ destination: Destination }> {
  if (!isCompanyDriveMode(user)) {
    return apiRequest<{ destination: Destination }>(
      id ? `/api/destinations/${id}` : '/api/destinations',
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const row: Destination = {
    id: id || crypto.randomUUID(),
    name: String(payload.name || ''),
    state_or_area: String(payload.state_or_area || ''),
    region: (payload.region as Destination['region']) || 'North India',
    description: String(payload.description || ''),
    attractions_json: JSON.stringify(Array.isArray(payload.attractions) ? payload.attractions : []),
    recommended_duration: String(payload.recommended_duration || ''),
    best_season: String(payload.best_season || ''),
    suggested_itinerary_json: JSON.stringify(
      Array.isArray(payload.suggested_itinerary) ? payload.suggested_itinerary : []
    ),
    travel_distance: String(payload.travel_distance || ''),
    seasonal_advisory: String(payload.seasonal_advisory || ''),
    admin_notes: String(payload.admin_notes || ''),
    is_active: payload.is_active === false ? 0 : 1,
    created_at: now,
    updated_at: now,
  };
  const list = ws.customDestinations || [];
  const idx = list.findIndex((d) => d.id === row.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...row, created_at: list[idx].created_at };
  else list.unshift(row);
  ws.customDestinations = list;
  await writeWorkspace(ws);
  return { destination: row };
}

export async function crmDeleteDestination(user: AuthUser, id: string): Promise<void> {
  if (!isCompanyDriveMode(user)) {
    await apiRequest(`/api/destinations/${id}`, { method: 'DELETE' });
    return;
  }
  const ws = await readWorkspace(user);
  ws.customDestinations = (ws.customDestinations || []).filter((d) => d.id !== id);
  await writeWorkspace(ws);
  trackActivityBg('DESTINATION_DELETED', `Deleted custom destination ${id.slice(0, 8)}`);
}

// ==========================================
// WHATSAPP, CUSTOM ITINERARIES, STAFF INCENTIVES,
// CONFIRMED DISPATCHES & GST INVOICES
// ==========================================

export async function crmGetWhatsAppConfig(user: AuthUser): Promise<WhatsAppIntegrationConfig> {
  const ws = await readWorkspace(user);
  return ws.whatsappConfig || createDefaultWhatsAppConfig(user.company_name);
}

export async function crmSaveWhatsAppConfig(
  user: AuthUser,
  config: WhatsAppIntegrationConfig
): Promise<WhatsAppIntegrationConfig> {
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const saved: WhatsAppIntegrationConfig = {
    ...config,
    connected_at: config.is_connected ? config.connected_at || now : undefined,
    updated_at: now,
  };
  ws.whatsappConfig = saved;
  await writeWorkspace(ws);
  trackActivityBg(
    'WHATSAPP_CONFIG_UPDATED',
    `${saved.is_connected ? 'Connected' : 'Updated'} ${saved.connection_mode} (${saved.business_whatsapp_number || 'no number'})`
  );
  return saved;
}

export async function crmListWhatsAppLogs(user: AuthUser): Promise<WhatsAppMessageLog[]> {
  const ws = await readWorkspace(user);
  return ws.whatsappLogs || [];
}

export async function crmAppendWhatsAppLog(
  user: AuthUser,
  entry: Omit<WhatsAppMessageLog, 'id' | 'sent_at'>
): Promise<WhatsAppMessageLog> {
  const ws = await readWorkspace(user);
  const item: WhatsAppMessageLog = {
    ...entry,
    id: crypto.randomUUID(),
    sent_at: new Date().toISOString(),
  };
  ws.whatsappLogs = [item, ...(ws.whatsappLogs || [])].slice(0, 200);
  await writeWorkspace(ws);
  trackActivityBg('WHATSAPP_DISPATCH', `${entry.recipient_type} -> ${entry.recipient_name} (${entry.related_code})`);
  return item;
}

export async function crmListCustomItineraries(user: AuthUser): Promise<SavedCustomItinerary[]> {
  const ws = await readWorkspace(user);
  return ws.customItineraries || [];
}

export async function crmSaveCustomItinerary(
  user: AuthUser,
  payload: Omit<SavedCustomItinerary, 'id' | 'created_at' | 'updated_at' | 'created_by'>,
  id?: string
): Promise<SavedCustomItinerary> {
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const list = ws.customItineraries || [];
  const existing = id ? list.find((item) => item.id === id) : undefined;
  const saved: SavedCustomItinerary = {
    ...payload,
    id: existing ? existing.id : crypto.randomUUID(),
    created_by: existing ? existing.created_by : user.full_name,
    created_at: existing ? existing.created_at : now,
    updated_at: now,
  };
  if (existing) {
    ws.customItineraries = list.map((item) => (item.id === existing.id ? saved : item));
  } else {
    ws.customItineraries = [saved, ...list];
  }
  await writeWorkspace(ws);
  trackActivityBg('CUSTOM_ITINERARY_SAVED', `${saved.title} (${saved.nights}N/${saved.days}D)`);
  return saved;
}

export async function crmDeleteCustomItinerary(user: AuthUser, id: string): Promise<void> {
  const ws = await readWorkspace(user);
  ws.customItineraries = (ws.customItineraries || []).filter((item) => item.id !== id);
  await writeWorkspace(ws);
}

export async function crmListStaffIncentiveData(user: AuthUser): Promise<{
  rules: StaffIncentiveRule[];
  payouts: StaffIncentivePayout[];
}> {
  const ws = await readWorkspace(user);
  return {
    rules: ws.staffIncentives || [],
    payouts: ws.staffPayouts || [],
  };
}

export async function crmSaveStaffIncentiveRule(
  user: AuthUser,
  rule: Omit<StaffIncentiveRule, 'id' | 'updated_at'> & { id?: string }
): Promise<StaffIncentiveRule> {
  const ws = await readWorkspace(user);
  const now = new Date().toISOString();
  const list = ws.staffIncentives || [];
  const existing = list.find(
    (r) => (rule.id && r.id === rule.id) || r.staff_key === rule.staff_key
  );
  const saved: StaffIncentiveRule = {
    ...rule,
    id: existing ? existing.id : crypto.randomUUID(),
    updated_at: now,
  };
  ws.staffIncentives = existing
    ? list.map((r) => (r.id === existing.id ? saved : r))
    : [saved, ...list];
  await writeWorkspace(ws);
  trackActivityBg('STAFF_INCENTIVE_RULE', `${saved.staff_name}: ${saved.rate_value} (${saved.incentive_type})`);
  return saved;
}

export async function crmToggleStaffPayout(
  user: AuthUser,
  payout: Omit<StaffIncentivePayout, 'id'>
): Promise<StaffIncentivePayout> {
  const ws = await readWorkspace(user);
  const list = ws.staffPayouts || [];
  const existing = list.find(
    (p) => p.staff_key === payout.staff_key && p.month_key === payout.month_key
  );
  const saved: StaffIncentivePayout = {
    ...payout,
    id: existing ? existing.id : crypto.randomUUID(),
    paid_at: payout.status === 'paid' ? new Date().toISOString() : undefined,
  };
  ws.staffPayouts = existing
    ? list.map((p) => (p.id === existing.id ? saved : p))
    : [saved, ...list];
  await writeWorkspace(ws);
  return saved;
}

export async function crmListBookingDispatches(
  user: AuthUser,
  confirmedQuotations: Quotation[] = []
): Promise<TourBookingDispatch[]> {
  const ws = await readWorkspace(user);
  const list = ws.bookingDispatches || [];
  let changed = false;
  for (const q of confirmedQuotations) {
    if (q.status === 'confirmed' && !list.some((d) => d.quotation_id === q.id)) {
      list.unshift(buildDefaultDispatchFromQuotation(q, user.company_name));
      changed = true;
    }
  }
  if (changed) {
    ws.bookingDispatches = list;
    await writeWorkspace(ws);
  }
  return list;
}

export async function crmSaveBookingDispatch(
  user: AuthUser,
  dispatch: TourBookingDispatch
): Promise<TourBookingDispatch> {
  const ws = await readWorkspace(user);
  const list = ws.bookingDispatches || [];
  const updated: TourBookingDispatch = {
    ...dispatch,
    updated_at: new Date().toISOString(),
  };
  const idx = list.findIndex((d) => d.id === updated.id || d.quotation_id === updated.quotation_id);
  if (idx >= 0) list[idx] = updated;
  else list.unshift(updated);
  ws.bookingDispatches = list;
  await writeWorkspace(ws);
  return updated;
}

export async function crmListGstInvoices(user: AuthUser): Promise<GstInvoice[]> {
  const ws = await readWorkspace(user);
  return ws.gstInvoices || [];
}

export async function crmSaveGstInvoice(
  user: AuthUser,
  payload: Omit<GstInvoice, 'id' | 'invoice_number' | 'created_at' | 'updated_at'> & {
    id?: string;
    invoice_number?: string;
  }
): Promise<GstInvoice> {
  const ws = await readWorkspace(user);
  const list = ws.gstInvoices || [];
  const now = new Date().toISOString();
  const existing = payload.id ? list.find((inv) => inv.id === payload.id) : undefined;
  const saved: GstInvoice = {
    ...payload,
    id: existing ? existing.id : crypto.randomUUID(),
    invoice_number: existing
      ? existing.invoice_number
      : payload.invoice_number || genCode('INV'),
    created_at: existing ? existing.created_at : now,
    updated_at: now,
  };
  if (existing) {
    ws.gstInvoices = list.map((inv) => (inv.id === existing.id ? saved : inv));
  } else {
    ws.gstInvoices = [saved, ...list];
  }
  await writeWorkspace(ws);
  trackActivityBg('GST_INVOICE_SAVED', `${saved.invoice_number} • ${saved.tax_month} • INR ${saved.grand_total}`);
  return saved;
}

export async function crmToggleGstFilingStatus(user: AuthUser, id: string): Promise<GstInvoice | null> {
  const ws = await readWorkspace(user);
  const list = ws.gstInvoices || [];
  const idx = list.findIndex((inv) => inv.id === id);
  if (idx === -1) return null;
  const current = list[idx];
  const nextStatus = current.gst_filing_status === 'paid_and_filed' ? 'pending' : 'paid_and_filed';
  const updated: GstInvoice = {
    ...current,
    gst_filing_status: nextStatus,
    gst_paid_date: nextStatus === 'paid_and_filed' ? new Date().toISOString().slice(0, 10) : '',
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  ws.gstInvoices = list;
  await writeWorkspace(ws);
  return updated;
}

export async function crmDeleteGstInvoice(user: AuthUser, id: string): Promise<void> {
  const ws = await readWorkspace(user);
  ws.gstInvoices = (ws.gstInvoices || []).filter((inv) => inv.id !== id);
  await writeWorkspace(ws);
}

// ==========================================
// TRAVEL ERP MODULE (Ledgers, Payables, Expenses)
// ==========================================

function computeBookingStatus(received: number, total: number): ErpBookingLedger['status'] {
  if (total > 0 && received >= total) return 'settled';
  if (received > 0) return 'partial';
  return 'open';
}

function computePayableStatus(paid: number, total: number): ErpVendorPayable['status'] {
  if (total > 0 && paid >= total) return 'paid';
  if (paid > 0) return 'partial';
  return 'pending';
}

export async function crmGetErpData(user: AuthUser): Promise<{
  bookings: ErpBookingLedger[];
  payables: ErpVendorPayable[];
  expenses: ErpExpense[];
}> {
  const ws = await readWorkspace(user);
  return {
    bookings: ws.erpBookings || [],
    payables: ws.erpVendorPayables || [],
    expenses: ws.erpExpenses || [],
  };
}

export async function crmSyncQuotationsToErp(
  user: AuthUser,
  quotations: Quotation[]
): Promise<{ addedBookings: number; addedPayables: number }> {
  const ws = await readWorkspace(user);
  const bookings = [...(ws.erpBookings || [])];
  const payables = [...(ws.erpVendorPayables || [])];
  const now = new Date().toISOString();

  let addedBookings = 0;
  let addedPayables = 0;

  for (const q of quotations) {
    if (q.status !== 'confirmed') continue;
    const alreadyExists = bookings.some(
      (b) => b.quotation_id === q.id || (q.quotation_code && b.quotation_code === q.quotation_code)
    );
    if (alreadyExists) continue;

    let parsedBreakdown: Partial<PricingBreakdown> = {};
    let parsedHotels: HotelBookingLine[] = [];
    let parsedVehicles: VehicleBookingLine[] = [];
    try {
      parsedBreakdown = JSON.parse(q.pricing_breakdown_json || '{}') as Partial<PricingBreakdown>;
    } catch {
      parsedBreakdown = {};
    }
    try {
      parsedHotels = JSON.parse(q.hotel_summary_json || '[]') as HotelBookingLine[];
    } catch {
      parsedHotels = [];
    }
    try {
      parsedVehicles = JSON.parse(q.vehicle_summary_json || '[]') as VehicleBookingLine[];
    } catch {
      parsedVehicles = [];
    }

    const hotelSupplierCost = Number(parsedBreakdown.hotelTotal || 0);
    const transportSupplierCost = Number(parsedBreakdown.vehicleTotal || 0);
    const otherSupplierCost =
      Number(parsedBreakdown.permitTotal || 0) +
      Number(parsedBreakdown.sightseeingTotal || 0) +
      Number(parsedBreakdown.pickupDropTotal || 0) +
      Number(parsedBreakdown.mealsTotal || 0) +
      Number(parsedBreakdown.activitiesTotal || 0) +
      Number(parsedBreakdown.parkingTollTotal || 0);

    const bookingCode = genCode('ERP');
    const newLedger: ErpBookingLedger = {
      id: crypto.randomUUID(),
      booking_code: bookingCode,
      quotation_id: q.id,
      quotation_code: q.quotation_code,
      client_name: q.client_name,
      client_phone: q.whatsapp || q.phone,
      destinations_text: q.destinations_text,
      travel_start_date: q.travel_start_date,
      travel_end_date: q.travel_end_date,
      package_value: Number(q.quoted_package_price || 0),
      received_amount: 0,
      payment_due_date: q.travel_start_date || now.slice(0, 10),
      hotel_supplier_cost: hotelSupplierCost,
      transport_supplier_cost: transportSupplierCost,
      other_supplier_cost: otherSupplierCost,
      status: 'open',
      payments: [],
      notes: `Synced from confirmed quote ${q.quotation_code}`,
      created_at: now,
      updated_at: now,
    };
    bookings.unshift(newLedger);
    addedBookings += 1;

    if (parsedHotels.length > 0) {
      for (const h of parsedHotels) {
        const bill = Math.max(0, Number(h.rooms || 1) * Number(h.nights || 1) * Number(h.ratePerRoomNight || 0));
        if (bill <= 0 && !h.hotelName) continue;
        payables.unshift({
          id: crypto.randomUUID(),
          vendor_name: h.hotelName || `Hotel (${q.destinations_text})`,
          vendor_type: 'Hotel',
          phone: '',
          quotation_code: q.quotation_code,
          booking_ref: bookingCode,
          service_date: q.travel_start_date || now.slice(0, 10),
          due_date: q.travel_start_date || now.slice(0, 10),
          total_bill: bill,
          paid_amount: 0,
          payment_mode: 'Bank Transfer',
          status: 'pending',
          notes: `${h.rooms || 1} rooms × ${h.nights || 1} nights (${h.mealPlan || 'MAP'}) for ${q.client_name}`,
          created_at: now,
          updated_at: now,
        });
        addedPayables += 1;
      }
    } else if (hotelSupplierCost > 0) {
      payables.unshift({
        id: crypto.randomUUID(),
        vendor_name: `Hotels (${q.destinations_text})`,
        vendor_type: 'Hotel',
        phone: '',
        quotation_code: q.quotation_code,
        booking_ref: bookingCode,
        service_date: q.travel_start_date || now.slice(0, 10),
        due_date: q.travel_start_date || now.slice(0, 10),
        total_bill: hotelSupplierCost,
        paid_amount: 0,
        payment_mode: 'Bank Transfer',
        status: 'pending',
        notes: `Hotel block for ${q.client_name}`,
        created_at: now,
        updated_at: now,
      });
      addedPayables += 1;
    }

    if (parsedVehicles.length > 0) {
      for (const v of parsedVehicles) {
        const unitCost =
          v.pricingMode === 'package'
            ? Number(v.packageRate || 0)
            : v.pricingMode === 'per_km'
              ? Number(v.estimatedKm || 0) * Number(v.ratePerKm || 0)
              : Number(v.days || q.days || 1) * Number(v.ratePerDay || 0);
        const bill = Math.max(
          0,
          (unitCost + Number(v.driverAllowancePerDay || 0) * Number(v.days || 1) + Number(v.parkingToll || 0)) *
            Number(v.quantity || 1)
        );
        if (bill <= 0 && !v.vehicleName) continue;
        payables.unshift({
          id: crypto.randomUUID(),
          vendor_name: v.vehicleName || `Transport (${q.destinations_text})`,
          vendor_type: 'Cab / Transport',
          phone: '',
          quotation_code: q.quotation_code,
          booking_ref: bookingCode,
          service_date: q.travel_start_date || now.slice(0, 10),
          due_date: q.travel_end_date || q.travel_start_date || now.slice(0, 10),
          total_bill: bill,
          paid_amount: 0,
          payment_mode: 'UPI',
          status: 'pending',
          notes: `${v.quantity || 1}x ${v.vehicleName || 'Vehicle'} for ${q.client_name}`,
          created_at: now,
          updated_at: now,
        });
        addedPayables += 1;
      }
    } else if (transportSupplierCost > 0) {
      payables.unshift({
        id: crypto.randomUUID(),
        vendor_name: `Transport Fleet (${q.destinations_text})`,
        vendor_type: 'Cab / Transport',
        phone: '',
        quotation_code: q.quotation_code,
        booking_ref: bookingCode,
        service_date: q.travel_start_date || now.slice(0, 10),
        due_date: q.travel_end_date || now.slice(0, 10),
        total_bill: transportSupplierCost,
        paid_amount: 0,
        payment_mode: 'UPI',
        status: 'pending',
        notes: `Cab fleet duty for ${q.client_name}`,
        created_at: now,
        updated_at: now,
      });
      addedPayables += 1;
    }
  }

  if (addedBookings > 0 || addedPayables > 0) {
    ws.erpBookings = bookings;
    ws.erpVendorPayables = payables;
    await writeWorkspace(ws);
    trackActivityBg('ERP_SYNC', `Synced ${addedBookings} bookings & ${addedPayables} vendor payables`);
  }

  return { addedBookings, addedPayables };
}

export async function crmSaveErpBooking(
  user: AuthUser,
  payload: Omit<ErpBookingLedger, 'id' | 'booking_code' | 'status' | 'created_at' | 'updated_at'> & {
    id?: string;
    booking_code?: string;
  }
): Promise<ErpBookingLedger> {
  const ws = await readWorkspace(user);
  const list = ws.erpBookings || [];
  const now = new Date().toISOString();
  const existing = payload.id ? list.find((b) => b.id === payload.id) : undefined;
  const receivedAmount = Math.max(0, Number(payload.received_amount || 0));
  const packageValue = Math.max(0, Number(payload.package_value || 0));
  const saved: ErpBookingLedger = {
    ...payload,
    id: existing ? existing.id : crypto.randomUUID(),
    booking_code: existing ? existing.booking_code : payload.booking_code || genCode('ERP'),
    package_value: packageValue,
    received_amount: receivedAmount,
    status: computeBookingStatus(receivedAmount, packageValue),
    payments: payload.payments || existing?.payments || [],
    created_at: existing ? existing.created_at : now,
    updated_at: now,
  };
  ws.erpBookings = existing
    ? list.map((b) => (b.id === existing.id ? saved : b))
    : [saved, ...list];
  await writeWorkspace(ws);
  trackActivityBg('ERP_BOOKING_SAVED', `${saved.booking_code} • ${saved.client_name} • INR ${saved.package_value}`);
  return saved;
}

export async function crmRecordErpClientPayment(
  user: AuthUser,
  bookingId: string,
  tx: Omit<ErpPaymentTransaction, 'id'>
): Promise<ErpBookingLedger | null> {
  const ws = await readWorkspace(user);
  const list = ws.erpBookings || [];
  const idx = list.findIndex((b) => b.id === bookingId);
  if (idx === -1) return null;
  const current = list[idx];
  const amount = Math.max(0, Number(tx.amount || 0));
  const nextTx: ErpPaymentTransaction = { ...tx, amount, id: crypto.randomUUID() };
  const nextPayments = [nextTx, ...(current.payments || [])];
  const nextReceived = current.received_amount + amount;
  const updated: ErpBookingLedger = {
    ...current,
    received_amount: nextReceived,
    status: computeBookingStatus(nextReceived, current.package_value),
    payments: nextPayments,
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  ws.erpBookings = list;
  await writeWorkspace(ws);
  trackActivityBg('ERP_RECEIPT', `${current.booking_code} +INR ${amount} (${tx.mode})`);
  return updated;
}

export async function crmDeleteErpBooking(user: AuthUser, id: string): Promise<void> {
  const ws = await readWorkspace(user);
  ws.erpBookings = (ws.erpBookings || []).filter((b) => b.id !== id);
  await writeWorkspace(ws);
}

export async function crmSaveErpVendorPayable(
  user: AuthUser,
  payload: Omit<ErpVendorPayable, 'id' | 'status' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<ErpVendorPayable> {
  const ws = await readWorkspace(user);
  const list = ws.erpVendorPayables || [];
  const now = new Date().toISOString();
  const existing = payload.id ? list.find((p) => p.id === payload.id) : undefined;
  const totalBill = Math.max(0, Number(payload.total_bill || 0));
  const paidAmount = Math.max(0, Number(payload.paid_amount || 0));
  const saved: ErpVendorPayable = {
    ...payload,
    id: existing ? existing.id : crypto.randomUUID(),
    total_bill: totalBill,
    paid_amount: paidAmount,
    status: computePayableStatus(paidAmount, totalBill),
    created_at: existing ? existing.created_at : now,
    updated_at: now,
  };
  ws.erpVendorPayables = existing
    ? list.map((p) => (p.id === existing.id ? saved : p))
    : [saved, ...list];
  await writeWorkspace(ws);
  trackActivityBg('ERP_VENDOR_PAYABLE', `${saved.vendor_name} (${saved.vendor_type}) • INR ${saved.total_bill}`);
  return saved;
}

export async function crmRecordErpVendorPayment(
  user: AuthUser,
  payableId: string,
  amount: number,
  paymentMode: string
): Promise<ErpVendorPayable | null> {
  const ws = await readWorkspace(user);
  const list = ws.erpVendorPayables || [];
  const idx = list.findIndex((p) => p.id === payableId);
  if (idx === -1) return null;
  const current = list[idx];
  const nextPaid = Math.min(current.total_bill, current.paid_amount + Math.max(0, amount));
  const updated: ErpVendorPayable = {
    ...current,
    paid_amount: nextPaid,
    payment_mode: paymentMode || current.payment_mode,
    status: computePayableStatus(nextPaid, current.total_bill),
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  ws.erpBookings = ws.erpBookings || [];
  ws.erpVendorPayables = list;
  await writeWorkspace(ws);
  return updated;
}

export async function crmDeleteErpVendorPayable(user: AuthUser, id: string): Promise<void> {
  const ws = await readWorkspace(user);
  ws.erpVendorPayables = (ws.erpVendorPayables || []).filter((p) => p.id !== id);
  await writeWorkspace(ws);
}

export async function crmSaveErpExpense(
  user: AuthUser,
  payload: Omit<ErpExpense, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<ErpExpense> {
  const ws = await readWorkspace(user);
  const list = ws.erpExpenses || [];
  const now = new Date().toISOString();
  const existing = payload.id ? list.find((e) => e.id === payload.id) : undefined;
  const saved: ErpExpense = {
    ...payload,
    id: existing ? existing.id : crypto.randomUUID(),
    amount: Math.max(0, Number(payload.amount || 0)),
    created_at: existing ? existing.created_at : now,
    updated_at: now,
  };
  ws.erpExpenses = existing
    ? list.map((e) => (e.id === existing.id ? saved : e))
    : [saved, ...list];
  await writeWorkspace(ws);
  trackActivityBg('ERP_EXPENSE', `${saved.category}: ${saved.title} • INR ${saved.amount}`);
  return saved;
}

export async function crmDeleteErpExpense(user: AuthUser, id: string): Promise<void> {
  const ws = await readWorkspace(user);
  ws.erpExpenses = (ws.erpExpenses || []).filter((e) => e.id !== id);
  await writeWorkspace(ws);
}
