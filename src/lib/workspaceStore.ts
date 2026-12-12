import { apiRequest, ApiError, getGasApiUrl } from './api';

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
  Hotel,
  Inquiry,
  InquiryStatus,
  PricingRule,
  Quotation,
  QuotationStatus,
  Vehicle,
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
}

const DB_NAME = 'super_travel_company_vault';
const STORE_NAME = 'workspaces';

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

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'companyId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function readWorkspace(user: AuthUser): Promise<CompanyWorkspaceData> {
  try {
    const db = await openVaultDb();
    const existing = await new Promise<CompanyWorkspaceData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(user.company_id);
      getReq.onsuccess = () => resolve(getReq.result as CompanyWorkspaceData | undefined);
      getReq.onerror = () => reject(getReq.error);
    });
    if (existing) return existing;
    const seeded = createInitialWorkspace(user);
    await writeWorkspace(seeded);
    return seeded;
  } catch {
    const lsKey = `st_ws_${user.company_id}`;
    const raw = localStorage.getItem(lsKey);
    if (raw) return JSON.parse(raw) as CompanyWorkspaceData;
    const seeded = createInitialWorkspace(user);
    localStorage.setItem(lsKey, JSON.stringify(seeded));
    return seeded;
  }
}

export async function writeWorkspace(data: CompanyWorkspaceData): Promise<void> {
  data.updatedAt = new Date().toISOString();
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
    return;
  }
  const ws = await readWorkspace(user);
  const idx = ws.quotations.findIndex((q) => q.id === id);
  if (idx === -1) throw new ApiError('Quotation not found.', 404);
  ws.quotations[idx].status = status;
  ws.quotations[idx].updated_at = new Date().toISOString();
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

// DESTINATIONS (Global Pan-India Catalog + Company Custom Destinations)
export async function crmListDestinations(
  user: AuthUser,
  filters: { region?: string; q?: string; activeOnly?: boolean } = {}
): Promise<{ destinations: Destination[] }> {
  const params = new URLSearchParams();
  if (filters.region) params.set('region', filters.region);
  if (filters.q) params.set('q', filters.q);
  if (filters.activeOnly) params.set('activeOnly', 'true');

  const res = await apiRequest<{ destinations: Destination[] }>(
    `/api/destinations?${params.toString()}`
  );
  if (!isCompanyDriveMode(user)) {
    return res;
  }

  const ws = await readWorkspace(user);
  let custom = [...(ws.customDestinations || [])];
  if (filters.activeOnly) custom = custom.filter((d) => d.is_active === 1);
  if (filters.region) custom = custom.filter((d) => d.region === filters.region);
  if (filters.q) {
    const ql = filters.q.toLowerCase();
    custom = custom.filter(
      (d) =>
        d.name.toLowerCase().includes(ql) ||
        d.state_or_area.toLowerCase().includes(ql) ||
        d.description.toLowerCase().includes(ql)
    );
  }
  return { destinations: [...custom, ...res.destinations] };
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
