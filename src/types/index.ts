export type UserRole = 'admin' | 'staff';

export interface StaffPermissions {
  can_create_inquiry: boolean;
  can_view_all_clients: boolean;
  can_edit_clients: boolean;
  can_create_quotations: boolean;
  can_manage_catalog: boolean;
  can_export_data: boolean;
}

export interface AuthUser {
  id: string;
  company_id: string;
  company_name: string;
  approval_status?: 'pending' | 'approved' | 'rejected';
  storage_mode?: 'platform_d1' | 'company_drive';
  drive_folder_url?: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  is_platform_admin?: boolean;
  permissions: StaffPermissions;
  is_active: boolean;
  last_login_at?: string | null;
  created_at?: string;
}

export interface AgencyBranding {
  id: number;
  agency_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  website: string;
  gst_or_reg_no: string;
  primary_color: string;
  secondary_color: string;
  logo_data_url: string;
  pdf_footer_text: string;
  default_inclusions: string;
  default_exclusions: string;
  terms_and_conditions: string;
  booking_instructions: string;
  updated_at?: string;
}

export interface SuggestedDayTemplate {
  dayTitle: string;
  summary: string;
  activities: string[];
}

export interface Destination {
  id: string;
  name: string;
  state_or_area: string;
  region:
    | 'East India'
    | 'North India'
    | 'South India'
    | 'West India'
    | 'North-East India'
    | 'Central India'
    | 'Islands';
  description: string;
  attractions_json: string;
  recommended_duration: string;
  best_season: string;
  suggested_itinerary_json: string;
  travel_distance: string;
  seasonal_advisory: string;
  admin_notes: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Hotel {
  id: string;
  name: string;
  destination_id: string | null;
  destination_name: string;
  category: 'Budget' | 'Standard' | 'Deluxe' | 'Premium';
  room_type: string;
  price_per_room_night: number;
  max_occupancy: number;
  meal_plan: string;
  contact_details: string;
  admin_notes: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Vehicle {
  id: string;
  vehicle_name: string;
  category: 'Hatchback' | 'Sedan' | 'SUV' | 'Innova' | 'Innova Crysta' | 'Tempo Traveller' | 'Other';
  seating_capacity: number;
  price_per_day: number;
  price_per_km: number;
  package_rate: number;
  applicable_destinations: string;
  driver_allowance_per_day: number;
  parking_toll_estimate: number;
  admin_notes: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface PricingRule {
  id: string;
  rule_name: string;
  rule_type: 'permit' | 'sightseeing' | 'pickup_drop' | 'meal' | 'activity' | 'service_charge' | 'tax';
  destination_scope: string;
  calculation_basis: 'flat' | 'per_person' | 'per_day' | 'per_vehicle' | 'percentage';
  amount: number;
  is_estimate: number;
  notes: string;
  is_active: number;
  updated_at: string;
}

export type InquiryStatus = 'pending' | 'quoted' | 'confirmed' | 'cancelled';

export interface Inquiry {
  id: string;
  inquiry_code: string;
  client_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  adults: number;
  children: number;
  children_ages: string;
  travel_start_date: string;
  travel_end_date: string;
  nights: number;
  days: number;
  pickup_location: string;
  drop_location: string;
  destinations_json: string;
  destinations_text: string;
  special_requirements: string;
  internal_notes: string;
  status: InquiryStatus;
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export type QuotationStatus = 'draft' | 'sent' | 'confirmed' | 'cancelled';

export interface HotelBookingLine {
  id: string;
  hotelId: string;
  hotelName: string;
  destination: string;
  category: string;
  roomType: string;
  mealPlan: string;
  rooms: number;
  nights: number;
  ratePerRoomNight: number;
  isEstimate?: boolean;
}

export interface VehicleBookingLine {
  id: string;
  vehicleId: string;
  vehicleName: string;
  category: string;
  seatingCapacity: number;
  pricingMode: 'per_day' | 'package' | 'per_km';
  days: number;
  ratePerDay: number;
  packageRate: number;
  estimatedKm: number;
  ratePerKm: number;
  driverAllowancePerDay: number;
  parkingToll: number;
  quantity: number;
  isEstimate?: boolean;
}

export interface ExtraChargeLine {
  id: string;
  label: string;
  category: 'sightseeing' | 'pickup_drop' | 'meal' | 'activity' | 'parking_toll' | 'permit' | 'other';
  basis: 'flat' | 'per_person' | 'per_day';
  unitAmount: number;
  isEstimate: boolean;
}

export interface PricingInput {
  calculationMode: 'itemized_fixed' | 'per_person_base';
  adults: number;
  children: number;
  days: number;
  perPersonBaseRate: number;
  hotels: HotelBookingLine[];
  vehicles: VehicleBookingLine[];
  extras: ExtraChargeLine[];
  serviceChargeType: 'flat' | 'percentage';
  serviceChargeValue: number;
  discountType: 'flat' | 'percentage';
  discountValue: number;
  manualAdjustment: number;
  manualAdjustmentNote: string;
}

export interface PricingBreakdown {
  totalPersons: number;
  hotelTotal: number;
  vehicleTotal: number;
  sightseeingTotal: number;
  pickupDropTotal: number;
  mealsTotal: number;
  activitiesTotal: number;
  parkingTollTotal: number;
  permitTotal: number;
  otherTotal: number;
  perPersonBaseTotal: number;
  baseSubtotal: number;
  serviceChargeAmount: number;
  discountAmount: number;
  manualAdjustment: number;
  manualAdjustmentNote: string;
  finalPackagePrice: number;
  perPersonPrice: number;
  hasZeroRateItems: boolean;
  hasEstimateItems: boolean;
  input?: PricingInput;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  title: string;
  location: string;
  description: string;
  activities: string[];
  seasonalNote: string;
}

export interface Quotation {
  id: string;
  quotation_code: string;
  inquiry_id: string | null;
  inquiry_code: string;
  quotation_date: string;
  client_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  destinations_text: string;
  travel_start_date: string;
  travel_end_date: string;
  nights: number;
  days: number;
  adults: number;
  children: number;
  total_persons: number;
  pickup_location: string;
  drop_location: string;
  hotel_summary_json: string;
  vehicle_summary_json: string;
  itinerary_json: string;
  pricing_breakdown_json: string;
  inclusions: string;
  exclusions: string;
  terms_and_conditions: string;
  quoted_package_price: number;
  per_person_price: number;
  status: QuotationStatus;
  internal_notes: string;
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}
