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
  company_slug?: string;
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
  default_pdf_template?: string;
  agency_state?: string;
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
  selected_sightseeing_json?: string;
  meal_plan?: string;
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
  pdf_template?: string;
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export type WhatsAppConnectionMode = 'whatsapp_web' | 'cloud_api';

export interface WhatsAppIntegrationConfig {
  is_connected: boolean;
  connection_mode: WhatsAppConnectionMode;
  business_whatsapp_number: string;
  display_name: string;
  cloud_phone_number_id: string;
  cloud_access_token: string;
  default_country_code: string;
  quote_template: string;
  hotel_confirmation_template: string;
  driver_confirmation_template: string;
  gst_invoice_template: string;
  staff_incentive_template: string;
  connected_at?: string;
  updated_at: string;
}

export interface WhatsAppMessageLog {
  id: string;
  recipient_type: 'client' | 'hotel' | 'driver' | 'staff';
  recipient_name: string;
  recipient_phone: string;
  related_code: string;
  mode_used: WhatsAppConnectionMode;
  message_text: string;
  status: 'opened_whatsapp' | 'sent_via_api' | 'failed';
  sent_at: string;
}

export interface SavedCustomItinerary {
  id: string;
  title: string;
  destinations_text: string;
  nights: number;
  days: number;
  category: 'Family' | 'Honeymoon' | 'Group' | 'Adventure' | 'Luxury' | 'Pilgrimage' | 'Custom';
  suggested_per_person: number;
  highlights: string;
  days_plan: ItineraryDay[];
  inclusions: string;
  exclusions: string;
  notes: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface StaffIncentiveRule {
  id: string;
  staff_key: string;
  staff_name: string;
  staff_email: string;
  staff_phone: string;
  incentive_type: 'percentage' | 'flat_per_booking';
  rate_value: number;
  monthly_target: number;
  target_bonus: number;
  notes: string;
  updated_at: string;
}

export interface StaffIncentivePayout {
  id: string;
  staff_key: string;
  staff_name: string;
  month_key: string; // YYYY-MM
  revenue_generated: number;
  incentive_amount: number;
  status: 'pending' | 'paid';
  paid_at?: string;
  note?: string;
}

export interface TourBookingDispatch {
  id: string;
  quotation_id: string;
  quotation_code: string;
  client_name: string;
  client_phone: string;
  destinations_text: string;
  tour_start_date: string;
  tour_end_date: string;
  total_persons: number;
  hotel_name: string;
  hotel_phone: string;
  hotel_rooms_summary: string;
  hotel_checkin_date: string;
  hotel_checkout_date: string;
  hotel_confirmed_at?: string;
  hotel_confirmation_message: string;
  driver_name: string;
  driver_phone: string;
  vehicle_details: string;
  pickup_point: string;
  pickup_time: string;
  driver_confirmed_at?: string;
  driver_confirmation_message: string;
  updated_at: string;
}

export interface GstInvoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  tax_month: string; // YYYY-MM (month in which GST is due)
  quotation_id?: string;
  quotation_code?: string;
  client_name: string;
  client_phone: string;
  client_email: string;
  client_gstin: string;
  client_state: string;
  agency_state: string;
  agency_gstin: string;
  sac_code: string;
  description: string;
  taxable_amount: number;
  gst_rate: number; // 5, 12, 18
  tax_mode: 'cgst_sgst' | 'igst';
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_tax: number;
  grand_total: number;
  payment_status: 'unpaid' | 'partial' | 'paid';
  gst_filing_status: 'pending' | 'paid_and_filed';
  gst_paid_date?: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ErpPaymentTransaction {
  id: string;
  date: string;
  amount: number;
  mode: 'UPI' | 'Bank Transfer' | 'Cash' | 'Card' | 'Cheque';
  reference?: string;
  note?: string;
}

export interface ErpBookingLedger {
  id: string;
  booking_code: string;
  quotation_id?: string;
  quotation_code?: string;
  client_name: string;
  client_phone: string;
  destinations_text: string;
  travel_start_date: string;
  travel_end_date: string;
  package_value: number;
  received_amount: number;
  payment_due_date: string;
  hotel_supplier_cost: number;
  transport_supplier_cost: number;
  other_supplier_cost: number;
  status: 'open' | 'partial' | 'settled';
  payments: ErpPaymentTransaction[];
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ErpVendorPayable {
  id: string;
  vendor_name: string;
  vendor_type: 'Hotel' | 'Cab / Transport' | 'DMC / Permit' | 'Guide / Activity' | 'Other';
  phone: string;
  quotation_code?: string;
  booking_ref?: string;
  service_date: string;
  due_date: string;
  total_bill: number;
  paid_amount: number;
  payment_mode: string;
  status: 'pending' | 'partial' | 'paid';
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ErpExpense {
  id: string;
  expense_date: string;
  category:
    | 'Office Rent'
    | 'Staff Salary'
    | 'Marketing & Ads'
    | 'Fuel & Travel'
    | 'Software & Tools'
    | 'Misc';
  title: string;
  vendor_or_payee: string;
  amount: number;
  payment_mode: 'UPI' | 'Bank Transfer' | 'Cash' | 'Card';
  notes: string;
  created_at: string;
  updated_at: string;
}
