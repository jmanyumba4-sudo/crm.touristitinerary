import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  Calendar,
  Copy,
  CopyPlus,
  Download,
  Edit3,
  FileText,
  KeyRound,
  Loader2,
  MessageCircle,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  crmGetInquiry,
  crmGetQuotation,
  crmGetWhatsAppConfig,
  crmListCustomItineraries,
  crmListDestinations,
  crmListHotels,
  crmListInquiries,
  crmListPricingRules,
  crmListVehicles,
  crmSaveCustomItinerary,
  crmSaveQuotation,
} from '../lib/workspaceStore';
import { apiRequest } from '../lib/api';
import {
  generateAiQuotationDraft,
  getSavedLocalGeminiKey,
  saveLocalGeminiKey,
} from '../lib/aiQuotation';
import { DestinationSightseeingSelector } from '../components/DestinationSightseeingSelector';
import { MEAL_PLAN_OPTIONS, POPULAR_INDIA_HUBS } from '../lib/panIndiaDestinations';
import { PdfTemplateSelector } from '../components/PdfTemplateSelector';
import { dispatchWhatsAppMessage } from '../lib/whatsapp';
import { getUniqueTourVisuals } from '../lib/destinationImages';
import { generateDraftItinerary } from '../lib/itinerary';
import { generateQuotationPdf } from '../lib/pdfGenerator';
import {
  calculateExtraLineTotal,
  calculateHotelLineTotal,
  calculatePackagePricing,
  calculateVehicleLineTotal,
  formatINR,
} from '../lib/pricing';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { useCrmPath } from '../lib/agencySlug';
import type {
  AuthUser,
  Destination,
  ExtraChargeLine,
  Hotel,
  HotelBookingLine,
  Inquiry,
  ItineraryDay,
  PricingBreakdown,
  PricingInput,
  PricingRule,
  Quotation,
  QuotationStatus,
  SavedCustomItinerary,
  Vehicle,
  VehicleBookingLine,
  WhatsAppIntegrationConfig,
} from '../types';

export const QuotationGeneratorPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const routeLocation = useLocation();
  const initialLocationState = (routeLocation.state || {}) as {
    selectedSightseeing?: Record<string, string[]>;
    mealPlan?: string;
  };
  const initialInquiryId = searchParams.get('inquiryId') || '';
  const initialQuotationId = searchParams.get('quotationId') || '';
  const initialCustomItineraryId = searchParams.get('customItineraryId') || '';
  const initialTemplateId = searchParams.get('templateId') || '';

  const { user } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const { crmPath } = useCrmPath();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [hotelsCatalog, setHotelsCatalog] = useState<Hotel[]>([]);
  const [vehiclesCatalog, setVehiclesCatalog] = useState<Vehicle[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Client & Trip State
  const [linkedInquiryId, setLinkedInquiryId] = useState(initialInquiryId);
  const [linkedInquiryCode, setLinkedInquiryCode] = useState('');
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [nights, setNights] = useState(4);
  const [days, setDays] = useState(5);
  const [pickupLocation, setPickupLocation] = useState('NJP / Bagdogra Airport (IXB)');
  const [dropLocation, setDropLocation] = useState('NJP / Bagdogra Airport (IXB)');
  const [mealPlan, setMealPlan] = useState(() => initialLocationState.mealPlan || 'MAP');
  const [selectedDestNames, setSelectedDestNames] = useState<string[]>(['Gangtok']);
  const [selectedSightseeing, setSelectedSightseeing] = useState<Record<string, string[]>>(
    () => initialLocationState.selectedSightseeing || {}
  );
  const [itineraryBuildMode, setItineraryBuildMode] = useState<'auto' | 'manual' | 'blank'>('auto');

  // Pricing State
  const [calculationMode, setCalculationMode] = useState<'itemized_fixed' | 'per_person_base'>('itemized_fixed');
  const [perPersonBaseRate, setPerPersonBaseRate] = useState(0);
  const [hotelLines, setHotelLines] = useState<HotelBookingLine[]>([]);
  const [vehicleLines, setVehicleLines] = useState<VehicleBookingLine[]>([]);
  const [extraLines, setExtraLines] = useState<ExtraChargeLine[]>([]);
  const [serviceChargeType, setServiceChargeType] = useState<'flat' | 'percentage'>('percentage');
  const [serviceChargeValue, setServiceChargeValue] = useState(0);
  const [discountType, setDiscountType] = useState<'flat' | 'percentage'>('flat');
  const [discountValue, setDiscountValue] = useState(0);
  const [manualAdjustment, setManualAdjustment] = useState(0);
  const [manualAdjustmentNote, setManualAdjustmentNote] = useState('');

  // Itinerary & Terms State
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);
  const [inclusions, setInclusions] = useState('');
  const [exclusions, setExclusions] = useState('');
  const [terms, setTerms] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [lastSavedQuote, setLastSavedQuote] = useState<Quotation | null>(null);
  const [editingQuotationId, setEditingQuotationId] = useState(initialQuotationId);
  const [editingQuotationCode, setEditingQuotationCode] = useState('');
  const [editingQuotationDate, setEditingQuotationDate] = useState(today);
  const [editingStatus, setEditingStatus] = useState<QuotationStatus>('sent');
  const [loadingEditQuote, setLoadingEditQuote] = useState(Boolean(initialQuotationId));
  const [includeDestinationImages, setIncludeDestinationImages] = useState(true);
  const [selectedPdfTemplate, setSelectedPdfTemplate] = useState(
    initialTemplateId || branding.default_pdf_template || 'classic-teal'
  );
  const [customItineraries, setCustomItineraries] = useState<SavedCustomItinerary[]>([]);
  const [staffList, setStaffList] = useState<AuthUser[]>([]);
  const [assignedStaffId, setAssignedStaffId] = useState(user?.id || '');
  const [waConfig, setWaConfig] = useState<WhatsAppIntegrationConfig | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTripStyle, setAiTripStyle] = useState('Family & Sightseeing');
  const [aiWhatsappPitch, setAiWhatsappPitch] = useState('');
  const [aiModelUsed, setAiModelUsed] = useState('');
  const [aiKeyInput, setAiKeyInput] = useState(() => getSavedLocalGeminiKey());
  const [showAiKeyPrompt, setShowAiKeyPrompt] = useState(false);

  useEffect(() => {
    if (initialQuotationId) return;
    setInclusions((prev) => prev || branding.default_inclusions || '');
    setExclusions((prev) => prev || branding.default_exclusions || '');
    setTerms((prev) => prev || branding.terms_and_conditions || '');
    if (initialTemplateId) {
      setSelectedPdfTemplate(initialTemplateId);
    } else if (branding.default_pdf_template) {
      setSelectedPdfTemplate((prev) => prev || branding.default_pdf_template || 'classic-teal');
    }
  }, [branding, initialQuotationId, initialTemplateId]);

  const applySavedCustomItinerary = (tpl: SavedCustomItinerary) => {
    setSelectedDestNames(
      tpl.destinations_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    setNights(tpl.nights);
    setDays(tpl.days);
    setItinerary(tpl.days_plan || []);
    if (tpl.inclusions) setInclusions(tpl.inclusions);
    if (tpl.exclusions) setExclusions(tpl.exclusions);
    showToast(`Loaded saved itinerary: ${tpl.title}`);
  };

  useEffect(() => {
    if (!user) return;
    setAssignedStaffId((prev) => prev || user.id);
    Promise.all([
      crmListInquiries(user, { limit: 50 }),
      crmListDestinations(user, { activeOnly: true }),
      crmListHotels(user, { activeOnly: true }),
      crmListVehicles(user, { activeOnly: true }),
      crmListPricingRules(user),
      crmListCustomItineraries(user),
      crmGetWhatsAppConfig(user),
    ])
      .then(([inqRes, destRes, hotelRes, vehRes, ruleRes, itinList, waCfg]) => {
        setInquiries(inqRes.inquiries);
        setDestinations(destRes.destinations);
        setHotelsCatalog(hotelRes.hotels);
        setVehiclesCatalog(vehRes.vehicles);
        setPricingRules(ruleRes.rules.filter((r) => r.is_active === 1));
        setCustomItineraries(itinList);
        setWaConfig(waCfg);
        if (initialCustomItineraryId) {
          const foundItin = itinList.find((x) => x.id === initialCustomItineraryId);
          if (foundItin) applySavedCustomItinerary(foundItin);
        }
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load catalog', 'error');
      })
      .finally(() => setLoadingCatalog(false));

    if (user.role === 'admin') {
      apiRequest<{ users: AuthUser[] }>('/api/users')
        .then((res) => setStaffList(res.users || [user]))
        .catch(() => setStaffList([user]));
    } else {
      setStaffList([user]);
    }
  }, [user, showToast]); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate from Inquiry when selected or passed via URL
  const loadInquiryIntoForm = (inq: Inquiry) => {
    setLinkedInquiryId(inq.id);
    setLinkedInquiryCode(inq.inquiry_code);
    setClientName(inq.client_name);
    setPhone(inq.phone);
    setWhatsapp(inq.whatsapp || inq.phone);
    setEmail(inq.email || '');
    setAdults(inq.adults);
    setChildren(inq.children);
    setStartDate(inq.travel_start_date);
    setEndDate(inq.travel_end_date);
    setNights(inq.nights);
    setDays(inq.days);
    setPickupLocation(inq.pickup_location);
    setDropLocation(inq.drop_location);
    if (inq.meal_plan) {
      setMealPlan(inq.meal_plan);
    }
    let dests: string[] = [];
    try {
      dests = JSON.parse(inq.destinations_json || '[]');
    } catch {
      dests = inq.destinations_text.split(',').map((s) => s.trim()).filter(Boolean);
    }
    setSelectedDestNames(dests);
    if (inq.selected_sightseeing_json) {
      try {
        const parsedSpots = JSON.parse(inq.selected_sightseeing_json) as Record<string, string[]>;
        if (parsedSpots && typeof parsedSpots === 'object') {
          setSelectedSightseeing(parsedSpots);
        }
      } catch {
        // ignore invalid sightseeing json
      }
    }
    setInternalNotes(inq.internal_notes || '');
  };

  useEffect(() => {
    if (!user || !initialInquiryId || initialQuotationId) return;
    crmGetInquiry(user, initialInquiryId)
      .then((res) => loadInquiryIntoForm(res.inquiry))
      .catch(() => {});
  }, [user, initialInquiryId, initialQuotationId]);

  // Populate from existing Quotation when ?quotationId= is passed for editing
  useEffect(() => {
    if (!user || !initialQuotationId) {
      setLoadingEditQuote(false);
      return;
    }
    setLoadingEditQuote(true);
    crmGetQuotation(user, initialQuotationId)
      .then((res) => {
        const qtn = res.quotation;
        setEditingQuotationId(qtn.id);
        setEditingQuotationCode(qtn.quotation_code);
        setEditingQuotationDate(qtn.quotation_date);
        setEditingStatus(qtn.status);
        setLinkedInquiryId(qtn.inquiry_id || '');
        setLinkedInquiryCode(qtn.inquiry_code || '');
        setClientName(qtn.client_name);
        setPhone(qtn.phone);
        setWhatsapp(qtn.whatsapp || qtn.phone);
        setEmail(qtn.email || '');
        setAdults(qtn.adults);
        setChildren(qtn.children);
        setStartDate(qtn.travel_start_date);
        setEndDate(qtn.travel_end_date);
        setNights(qtn.nights);
        setDays(qtn.days);
        setPickupLocation(qtn.pickup_location || '');
        setDropLocation(qtn.drop_location || '');
        setSelectedDestNames(
          qtn.destinations_text
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        setInclusions(qtn.inclusions || '');
        setExclusions(qtn.exclusions || '');
        setTerms(qtn.terms_and_conditions || '');
        setInternalNotes(qtn.internal_notes || '');
        if (qtn.pdf_template) setSelectedPdfTemplate(qtn.pdf_template);
        if (qtn.assigned_staff_id) setAssignedStaffId(qtn.assigned_staff_id);

        try {
          const parsedHotels = JSON.parse(qtn.hotel_summary_json || '[]');
          setHotelLines(Array.isArray(parsedHotels) ? parsedHotels : []);
        } catch {
          setHotelLines([]);
        }

        try {
          const parsedVehicles = JSON.parse(qtn.vehicle_summary_json || '[]');
          setVehicleLines(Array.isArray(parsedVehicles) ? parsedVehicles : []);
        } catch {
          setVehicleLines([]);
        }

        try {
          const parsedItin = JSON.parse(qtn.itinerary_json || '[]');
          setItinerary(Array.isArray(parsedItin) ? parsedItin : []);
        } catch {
          setItinerary([]);
        }

        try {
          const parsedPricing = JSON.parse(qtn.pricing_breakdown_json || '{}') as PricingBreakdown;
          if (parsedPricing.input) {
            const inp = parsedPricing.input;
            setCalculationMode(inp.calculationMode || 'itemized_fixed');
            setPerPersonBaseRate(inp.perPersonBaseRate || 0);
            setExtraLines(Array.isArray(inp.extras) ? inp.extras : []);
            setServiceChargeType(inp.serviceChargeType || 'percentage');
            setServiceChargeValue(inp.serviceChargeValue || 0);
            setDiscountType(inp.discountType || 'flat');
            setDiscountValue(inp.discountValue || 0);
            setManualAdjustment(inp.manualAdjustment || 0);
            setManualAdjustmentNote(inp.manualAdjustmentNote || '');
          } else {
            // Backward-compatible fallback for quotes saved before raw input tracking
            const fallbackExtras: ExtraChargeLine[] = [];
            const pushIfPositive = (
              amount: number | undefined,
              label: string,
              category: ExtraChargeLine['category']
            ) => {
              if (amount && amount > 0) {
                fallbackExtras.push({
                  id: `${category}-${Math.random().toString(36).slice(2, 6)}`,
                  label,
                  category,
                  basis: 'flat',
                  unitAmount: amount,
                  isEstimate: false,
                });
              }
            };
            pushIfPositive(parsedPricing.sightseeingTotal, 'Sightseeing Charges', 'sightseeing');
            pushIfPositive(parsedPricing.pickupDropTotal, 'Pickup / Drop Charges', 'pickup_drop');
            pushIfPositive(parsedPricing.mealsTotal, 'Meal Charges', 'meal');
            pushIfPositive(parsedPricing.activitiesTotal, 'Activities', 'activity');
            pushIfPositive(parsedPricing.parkingTollTotal, 'Parking & Tolls', 'parking_toll');
            pushIfPositive(parsedPricing.permitTotal, 'Permits & Processing', 'permit');
            pushIfPositive(parsedPricing.otherTotal, 'Other Expenses', 'other');
            setExtraLines(fallbackExtras);
            if (parsedPricing.perPersonBaseTotal && parsedPricing.perPersonBaseTotal > 0) {
              setCalculationMode('per_person_base');
              setPerPersonBaseRate(
                Math.round(parsedPricing.perPersonBaseTotal / Math.max(1, qtn.total_persons))
              );
            }
            if (parsedPricing.serviceChargeAmount) {
              setServiceChargeType('flat');
              setServiceChargeValue(parsedPricing.serviceChargeAmount);
            }
            if (parsedPricing.discountAmount) {
              setDiscountType('flat');
              setDiscountValue(parsedPricing.discountAmount);
            }
            setManualAdjustment(parsedPricing.manualAdjustment || 0);
            setManualAdjustmentNote(parsedPricing.manualAdjustmentNote || '');
          }
        } catch {
          // ignore malformed pricing json
        }
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load quotation for editing.', 'error');
      })
      .finally(() => setLoadingEditQuote(false));
  }, [user, initialQuotationId, showToast]);

  const selectedDestinationObjects = useMemo(
    () => destinations.filter((d) => selectedDestNames.includes(d.name)),
    [destinations, selectedDestNames]
  );

  const selectedVisuals = useMemo(
    () => getUniqueTourVisuals(selectedDestNames, destinations, 3),
    [selectedDestNames, destinations]
  );

  const availableSightseeingPoints = useMemo(() => {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const d of selectedDestinationObjects) {
      try {
        const arr = JSON.parse(d.attractions_json || '[]');
        if (Array.isArray(arr)) {
          for (const spot of arr) {
            const s = String(spot).trim();
            if (s && !seen.has(s.toLowerCase())) {
              seen.add(s.toLowerCase());
              out.push(s);
            }
          }
        }
      } catch {
        // ignore
      }
    }
    return out;
  }, [selectedDestinationObjects]);

  // Auto-generate initial itinerary if empty once destinations load (only for brand-new quotes)
  useEffect(() => {
    if (
      !initialQuotationId &&
      itinerary.length === 0 &&
      destinations.length > 0 &&
      selectedDestNames.length > 0
    ) {
      setItinerary(
        generateDraftItinerary({
          days,
          startDate,
          pickupLocation,
          dropLocation,
          selectedDestinations: selectedDestinationObjects,
        })
      );
    }
  }, [destinations.length, initialQuotationId]); // eslint-disable-line react-hooks/exhaustive-deps

  const pricingBreakdown = useMemo(
    () =>
      calculatePackagePricing({
        calculationMode,
        adults,
        children,
        days,
        perPersonBaseRate,
        hotels: hotelLines,
        vehicles: vehicleLines,
        extras: extraLines,
        serviceChargeType,
        serviceChargeValue,
        discountType,
        discountValue,
        manualAdjustment,
        manualAdjustmentNote,
      }),
    [
      calculationMode,
      adults,
      children,
      days,
      perPersonBaseRate,
      hotelLines,
      vehicleLines,
      extraLines,
      serviceChargeType,
      serviceChargeValue,
      discountType,
      discountValue,
      manualAdjustment,
      manualAdjustmentNote,
    ]
  );

  const handleRegenerateItinerary = () => {
    setItineraryBuildMode('manual');
    const generated = generateDraftItinerary({
      days,
      startDate,
      pickupLocation,
      dropLocation,
      selectedDestinations: selectedDestinationObjects,
      selectedSightseeing,
    });
    setItinerary(generated);
    showToast('Itinerary built directly from your selected destinations & sightseeing points!');
  };

  const handleAiGenerateQuotation = async (overrideKey?: string) => {
    if (selectedDestNames.length === 0) {
      showToast('Select at least one destination first.', 'error');
      return;
    }

    setItineraryBuildMode('auto');
    setAiGenerating(true);
    try {
      const hotelsSummary = hotelLines.length
        ? hotelLines
            .map((h) => `${h.hotelName} (${h.destination}, ${h.nights}N ${h.mealPlan})`)
            .join('; ')
        : '';
      const vehiclesSummary = vehicleLines.length
        ? vehicleLines.map((v) => `${v.vehicleName} x${v.quantity}`).join(', ')
        : '';

      const draft = await generateAiQuotationDraft(
        {
          destinations: selectedDestNames,
          selectedSightseeing,
          selectedDestinationObjects,
          nights,
          days,
          adults,
          children,
          startDate,
          endDate,
          pickupLocation,
          dropLocation,
          clientName: clientName.trim() || 'Valued Guest',
          tripStyle: aiTripStyle,
          mealPlan,
          hotelsSummary,
          vehiclesSummary,
          specialRequirements: internalNotes.trim(),
          agencyName: user?.company_name || 'Super Travel Agency',
        },
        overrideKey
      );

      if (draft.itinerary.length > 0) {
        setItinerary(draft.itinerary);
      }
      if (draft.inclusions) {
        setInclusions(draft.inclusions);
      }
      if (draft.exclusions) {
        setExclusions(draft.exclusions);
      }
      setAiWhatsappPitch(draft.whatsappPitch || '');
      setAiModelUsed(draft.modelUsed || 'Smart Sightseeing Engine');
      setShowAiKeyPrompt(false);
      showToast(
        draft.source === 'smart-auto'
          ? `Automatically created ${draft.itinerary.length}-day tour plan in simple English!`
          : `Gemini AI created ${draft.itinerary.length}-day tour plan & WhatsApp message!`
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not generate automatic quotation.',
        'error'
      );
    } finally {
      setAiGenerating(false);
    }
  };

  const handleRunSelectedGenerator = (mode: 'auto' | 'manual' | 'blank' = itineraryBuildMode) => {
    setItineraryBuildMode(mode);
    if (mode === 'auto') {
      void handleAiGenerateQuotation();
      return;
    }
    if (mode === 'manual') {
      handleRegenerateItinerary();
      return;
    }
    const blankDays = Array.from({ length: Math.max(1, days) }, (_, idx) => ({
      dayNumber: idx + 1,
      dateLabel: `Day ${idx + 1}`,
      title: `Day ${idx + 1} Plan`,
      location: selectedDestNames[idx % Math.max(1, selectedDestNames.length)] || 'Tour Stop',
      description: '',
      activities: [],
      seasonalNote: '',
    }));
    setItinerary(blankDays);
    showToast(`Added ${blankDays.length} blank day cards so you can type your own plan!`);
  };

  const addHotelLine = (hotelId?: string) => {
    const h = hotelsCatalog.find((item) => item.id === hotelId) || hotelsCatalog[0];
    setHotelLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        hotelId: h?.id || '',
        hotelName: h?.name || 'Custom Hotel (Set Name)',
        destination: h?.destination_name || selectedDestNames[0] || 'Gangtok',
        category: h?.category || 'Standard',
        roomType: h?.room_type || 'Deluxe Room',
        mealPlan: h?.meal_plan || mealPlan || 'MAP',
        rooms: Math.max(1, Math.ceil((adults + children) / 2)),
        nights: Math.max(1, nights),
        ratePerRoomNight: h?.price_per_room_night ?? 0,
      },
    ]);
  };

  const addVehicleLine = (vehicleId?: string) => {
    const v = vehiclesCatalog.find((item) => item.id === vehicleId) || vehiclesCatalog[0];
    setVehicleLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        vehicleId: v?.id || '',
        vehicleName: v?.vehicle_name || 'Hill SUV',
        category: v?.category || 'SUV',
        seatingCapacity: v?.seating_capacity || 7,
        pricingMode: v && v.package_rate > 0 && v.price_per_day === 0 ? 'package' : 'per_day',
        days: Math.max(1, days),
        ratePerDay: v?.price_per_day ?? 0,
        packageRate: v?.package_rate ?? 0,
        estimatedKm: 0,
        ratePerKm: v?.price_per_km ?? 0,
        driverAllowancePerDay: v?.driver_allowance_per_day ?? 0,
        parkingToll: v?.parking_toll_estimate ?? 0,
        quantity: 1,
      },
    ]);
  };

  const addExtraLine = (rule?: PricingRule) => {
    const categoryMap: Record<string, ExtraChargeLine['category']> = {
      permit: 'permit',
      sightseeing: 'sightseeing',
      pickup_drop: 'pickup_drop',
      meal: 'meal',
      activity: 'activity',
    };
    const basisMap: Record<string, ExtraChargeLine['basis']> = {
      per_person: 'per_person',
      per_day: 'per_day',
    };
    setExtraLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: rule ? rule.rule_name : 'Sightseeing / Permit / Add-on',
        category: rule ? categoryMap[rule.rule_type] || 'other' : 'sightseeing',
        basis: rule ? basisMap[rule.calculation_basis] || 'flat' : 'flat',
        unitAmount: rule ? rule.amount : 0,
        isEstimate: rule ? rule.is_estimate === 1 : false,
      },
    ]);
  };

  const buildPdfPayload = (quoteCode: string, quoteDate: string) => ({
    quotationCode: quoteCode,
    quotationDate: quoteDate,
    clientName: clientName || 'Valued Guest',
    phone: phone || '-',
    whatsapp: whatsapp || phone || '-',
    email,
    destinationsText: selectedDestNames.join(', ') || 'Custom Tour',
    travelStartDate: startDate,
    travelEndDate: endDate,
    nights,
    days,
    adults,
    children,
    pickupLocation,
    dropLocation,
    hotels: hotelLines,
    vehicles: vehicleLines,
    itinerary,
    pricing: pricingBreakdown,
    inclusions,
    exclusions,
    termsAndConditions: terms,
    bookingInstructions: branding.booking_instructions || '',
    includeDestinationImages,
    destinationVisuals: selectedVisuals,
    templateId: selectedPdfTemplate,
  });

  const currentPricingInput: PricingInput = useMemo(
    () => ({
      calculationMode,
      adults,
      children,
      days,
      perPersonBaseRate,
      hotels: hotelLines,
      vehicles: vehicleLines,
      extras: extraLines,
      serviceChargeType,
      serviceChargeValue,
      discountType,
      discountValue,
      manualAdjustment,
      manualAdjustmentNote,
    }),
    [
      calculationMode,
      adults,
      children,
      days,
      perPersonBaseRate,
      hotelLines,
      vehicleLines,
      extraLines,
      serviceChargeType,
      serviceChargeValue,
      discountType,
      discountValue,
      manualAdjustment,
      manualAdjustmentNote,
    ]
  );

  const saveQuotation = async (mode: 'create' | 'update') => {
    if (!clientName.trim() || !phone.trim()) {
      showToast('Please enter client name and mobile number.', 'error');
      return;
    }
    if (selectedDestNames.length === 0) {
      showToast('Select at least one destination.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        inquiry_id: linkedInquiryId || null,
        inquiry_code: linkedInquiryCode,
        quotation_date: mode === 'update' ? editingQuotationDate : today,
        client_name: clientName,
        phone,
        whatsapp: whatsapp || phone,
        email,
        destinations_text: selectedDestNames.join(', '),
        travel_start_date: startDate,
        travel_end_date: endDate,
        nights,
        days,
        adults,
        children,
        pickup_location: pickupLocation,
        drop_location: dropLocation,
        hotel_summary: hotelLines,
        vehicle_summary: vehicleLines,
        itinerary,
        pricing_breakdown: { ...pricingBreakdown, input: currentPricingInput },
        inclusions,
        exclusions,
        terms_and_conditions: terms,
        quoted_package_price: pricingBreakdown.finalPackagePrice,
        per_person_price: pricingBreakdown.perPersonPrice,
        status: mode === 'update' ? editingStatus : 'sent',
        internal_notes: internalNotes,
        pdf_template: selectedPdfTemplate,
        assigned_staff_id: assignedStaffId || user?.id,
        assigned_staff_name:
          staffList.find((s) => s.id === assignedStaffId)?.full_name || user?.full_name || '',
      };

      const isUpdating = mode === 'update' && Boolean(editingQuotationId);
      if (!user) return;
      const res = await crmSaveQuotation(
        user,
        payload,
        isUpdating ? editingQuotationId : undefined
      );

      setLastSavedQuote(res.quotation);
      setEditingQuotationId(res.quotation.id);
      setEditingQuotationCode(res.quotation.quotation_code);
      setEditingQuotationDate(res.quotation.quotation_date);
      setEditingStatus(res.quotation.status);
      if (!isUpdating) {
        setSearchParams({ quotationId: res.quotation.id }, { replace: true });
      }

      await generateQuotationPdf(
        buildPdfPayload(res.quotation.quotation_code, res.quotation.quotation_date),
        branding
      );
      showToast(
        isUpdating
          ? `Quotation ${res.quotation.quotation_code} updated & new PDF downloaded!`
          : `Summary saved (${res.quotation.quotation_code}) & PDF downloaded locally! (PDF is never stored on server)`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save quotation.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndGeneratePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveQuotation(editingQuotationId ? 'update' : 'create');
  };

  const whatsappShareUrl = lastSavedQuote
    ? `https://wa.me/${(whatsapp || phone).replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hello ${clientName}, please find attached your tour quotation (${lastSavedQuote.quotation_code}) for ${selectedDestNames.join(', ')} (${nights}N/${days}D) totalling ${formatINR(pricingBreakdown.finalPackagePrice)}. Let us know if you would like any customization!`
      )}`
    : '';

  if (loadingCatalog || loadingEditQuote) {
    return <div className="py-12 text-center text-slate-500">Loading quotation workspace...</div>;
  }

  return (
    <form onSubmit={handleSaveAndGeneratePdf} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editingQuotationId
              ? `Edit Quotation (${editingQuotationCode})`
              : 'Create Tour Quotation'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Fill in guest details, meal plan, hotels and cab, create your day-by-day plan in simple English, and download a clean PDF.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={itineraryBuildMode}
            onChange={(e) => setItineraryBuildMode(e.target.value as 'auto' | 'manual' | 'blank')}
            className="rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-950 focus:border-indigo-500"
            aria-label="Choose how to generate quotation"
          >
            <option value="auto">Automatic Plan (Full Tour + Meals + Pitch)</option>
            <option value="manual">Manual Plan (From Selected Sightseeing)</option>
            <option value="blank">Write Custom Plan Manually (Blank Days)</option>
          </select>
          <button
            type="button"
            disabled={aiGenerating}
            onClick={() => handleRunSelectedGenerator()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
          >
            {aiGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            {aiGenerating ? 'Creating Plan...' : 'Generate Plan'}
          </button>
          {editingQuotationId ? (
            <Link
              to={crmPath('quotations')}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← Back to History
            </Link>
          ) : (
            <select
              value={linkedInquiryId}
              onChange={(e) => {
                const found = inquiries.find((i) => i.id === e.target.value);
                if (found) loadInquiryIntoForm(found);
                else {
                  setLinkedInquiryId('');
                  setLinkedInquiryCode('');
                }
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm max-w-xs"
            >
              <option value="">-- Load Saved Inquiry (Optional) --</option>
              {inquiries.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.inquiry_code} — {i.client_name} ({i.travel_start_date})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {editingQuotationId && !lastSavedQuote && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-sky-900">
            <Edit3 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Editing Saved Quotation {editingQuotationCode}</p>
              <p className="text-xs text-sky-800">
                Modify hotels, vehicles, prices, itinerary, or terms below. You can update this quotation directly or save as a new copy.
              </p>
            </div>
          </div>
        </div>
      )}

      {lastSavedQuote && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-emerald-900">
            <p className="font-bold">
              Quotation {lastSavedQuote.quotation_code} Saved & PDF Downloaded!
            </p>
            <p className="text-xs text-emerald-800">
              Only the client & pricing summary was saved in D1. Attach the downloaded PDF manually in WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await generateQuotationPdf(
                  buildPdfPayload(lastSavedQuote.quotation_code, lastSavedQuote.quotation_date),
                  branding
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              <Download className="w-3.5 h-3.5" /> Re-download PDF
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!user || !waConfig) {
                  window.open(whatsappShareUrl, '_blank', 'noopener,noreferrer');
                  return;
                }
                const msg = `Hello ${clientName}, please find attached your tour quotation (${lastSavedQuote.quotation_code}) for ${selectedDestNames.join(', ')} (${nights}N/${days}D, ${startDate} to ${endDate}) totalling ${formatINR(pricingBreakdown.finalPackagePrice)}. Let us know for any changes!`;
                const res = await dispatchWhatsAppMessage({
                  user,
                  config: waConfig,
                  recipientType: 'client',
                  recipientName: clientName,
                  recipientPhone: whatsapp || phone,
                  relatedCode: lastSavedQuote.quotation_code,
                  message: msg,
                });
                if (res.ok) showToast('Quotation dispatched to client via WhatsApp!');
                else showToast(res.error || 'Could not send via WhatsApp', 'error');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Send via Connected WhatsApp
            </button>
            <Link
              to={crmPath('confirmations')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Hotel &amp; Driver Dispatch
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Builder */}
        <div className="xl:col-span-2 space-y-6">
          {/* Section A: Client & Destinations */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">1. Client & Travel Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Client Name *</label>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mobile *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">WhatsApp</label>
                <input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as mobile"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nights</label>
                  <input
                    type="number"
                    min={0}
                    value={nights}
                    onChange={(e) => {
                      const n = Math.max(0, Number(e.target.value));
                      setNights(n);
                      setDays(n + 1);
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Days</label>
                  <input
                    type="number"
                    min={1}
                    value={days}
                    onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Adults / Children</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min={1}
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                    title="Adults"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                    title="Children"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">From / Pickup</label>
                <input
                  list="qtn-india-hubs"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">To / Drop</label>
                <input
                  list="qtn-india-hubs"
                  value={dropLocation}
                  onChange={(e) => setDropLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Meal Plan (Food Included in Package)
                </label>
                <select
                  value={mealPlan}
                  onChange={(e) => setMealPlan(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-600"
                >
                  {MEAL_PLAN_OPTIONS.map((mp) => (
                    <option key={mp.code} value={mp.code}>
                      {mp.label}
                    </option>
                  ))}
                </select>
              </div>
              <datalist id="qtn-india-hubs">
                {POPULAR_INDIA_HUBS.map((hub) => (
                  <option key={hub} value={hub} />
                ))}
              </datalist>
            </div>

            <div className="pt-1">
              <DestinationSightseeingSelector
                destinations={destinations}
                selectedDestinations={selectedDestNames}
                onChangeSelectedDestinations={setSelectedDestNames}
                selectedSightseeing={selectedSightseeing}
                onChangeSelectedSightseeing={setSelectedSightseeing}
                compact
              />
            </div>
          </div>

          {/* Section B: Hotels */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">2. Hotels & Accommodation</h2>
              <button
                type="button"
                onClick={() => addHotelLine()}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
              >
                <Plus className="w-3.5 h-3.5" /> Add Hotel Stay
              </button>
            </div>

            {hotelLines.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No hotels added yet. Click <strong>Add Hotel Stay</strong> (or use Per-Person Package mode below).
              </p>
            ) : (
              <div className="space-y-3">
                {hotelLines.map((line, idx) => (
                  <div key={line.id} className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={line.hotelId}
                        onChange={(e) => {
                          const h = hotelsCatalog.find((item) => item.id === e.target.value);
                          const next = [...hotelLines];
                          if (h) {
                            next[idx] = {
                              ...line,
                              hotelId: h.id,
                              hotelName: h.name,
                              destination: h.destination_name,
                              category: h.category,
                              roomType: h.room_type,
                              mealPlan: h.meal_plan,
                              ratePerRoomNight: h.price_per_room_night,
                            };
                          } else {
                            next[idx] = { ...line, hotelId: '' };
                          }
                          setHotelLines(next);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold flex-1 min-w-[200px]"
                      >
                        <option value="">Custom Hotel Entry</option>
                        {hotelsCatalog.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.destination_name} — {h.name} ({h.category} • {formatINR(h.price_per_room_night)}/night)
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setHotelLines((prev) => prev.filter((x) => x.id !== line.id))}
                        className="text-rose-600 hover:bg-rose-50 p-1 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
                      <input
                        value={line.hotelName}
                        onChange={(e) => {
                          const next = [...hotelLines];
                          next[idx] = { ...line, hotelName: e.target.value };
                          setHotelLines(next);
                        }}
                        placeholder="Hotel Name"
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        value={line.destination}
                        onChange={(e) => {
                          const next = [...hotelLines];
                          next[idx] = { ...line, destination: e.target.value };
                          setHotelLines(next);
                        }}
                        placeholder="City"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <div>
                        <label className="block text-xs font-medium text-slate-500">Meal Plan</label>
                        <select
                          value={line.mealPlan}
                          onChange={(e) => {
                            const next = [...hotelLines];
                            next[idx] = { ...line, mealPlan: e.target.value };
                            setHotelLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-semibold"
                        >
                          {MEAL_PLAN_OPTIONS.map((mp) => (
                            <option key={mp.code} value={mp.code}>
                              {mp.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500">Rooms</label>
                        <input
                          type="number"
                          min={1}
                          value={line.rooms}
                          onChange={(e) => {
                            const next = [...hotelLines];
                            next[idx] = { ...line, rooms: Math.max(1, Number(e.target.value)) };
                            setHotelLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-500">Nights</label>
                          <input
                            type="number"
                            min={1}
                            value={line.nights}
                            onChange={(e) => {
                              const next = [...hotelLines];
                              next[idx] = { ...line, nights: Math.max(1, Number(e.target.value)) };
                              setHotelLines(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-500">Rate</label>
                          <input
                            type="number"
                            min={0}
                            value={line.ratePerRoomNight}
                            onChange={(e) => {
                              const next = [...hotelLines];
                              next[idx] = { ...line, ratePerRoomNight: Math.max(0, Number(e.target.value)) };
                              setHotelLines(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm text-slate-600">
                      <span>{line.category} • {line.roomType} • {line.mealPlan}</span>
                      <span className="font-bold text-slate-900">
                        Subtotal: {formatINR(calculateHotelLineTotal(line))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section C: Vehicles */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">3. Transport & Vehicles</h2>
              <button
                type="button"
                onClick={() => addVehicleLine()}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
              >
                <Plus className="w-3.5 h-3.5" /> Add Vehicle
              </button>
            </div>

            {vehicleLines.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No vehicles added yet.</p>
            ) : (
              <div className="space-y-3">
                {vehicleLines.map((line, idx) => (
                  <div key={line.id} className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={line.vehicleId}
                        onChange={(e) => {
                          const v = vehiclesCatalog.find((item) => item.id === e.target.value);
                          const next = [...vehicleLines];
                          if (v) {
                            next[idx] = {
                              ...line,
                              vehicleId: v.id,
                              vehicleName: v.vehicle_name,
                              category: v.category,
                              seatingCapacity: v.seating_capacity,
                              ratePerDay: v.price_per_day,
                              packageRate: v.package_rate,
                              ratePerKm: v.price_per_km,
                              driverAllowancePerDay: v.driver_allowance_per_day,
                              parkingToll: v.parking_toll_estimate,
                            };
                          }
                          setVehicleLines(next);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold flex-1 min-w-[200px]"
                      >
                        <option value="">Custom Vehicle</option>
                        {vehiclesCatalog.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.category} — {v.vehicle_name} ({v.seating_capacity} Seats • {formatINR(v.price_per_day)}/d)
                          </option>
                        ))}
                      </select>
                      <select
                        value={line.pricingMode}
                        onChange={(e) => {
                          const next = [...vehicleLines];
                          next[idx] = {
                            ...line,
                            pricingMode: e.target.value as VehicleBookingLine['pricingMode'],
                          };
                          setVehicleLines(next);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="per_day">Per-Day Rate</option>
                        <option value="package">Fixed Package</option>
                        <option value="per_km">Per-Km Rate</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setVehicleLines((prev) => prev.filter((x) => x.id !== line.id))}
                        className="text-rose-600 hover:bg-rose-50 p-1 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500">Qty</label>
                        <input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) => {
                            const next = [...vehicleLines];
                            next[idx] = { ...line, quantity: Math.max(1, Number(e.target.value)) };
                            setVehicleLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">Days</label>
                        <input
                          type="number"
                          min={1}
                          value={line.days}
                          onChange={(e) => {
                            const next = [...vehicleLines];
                            next[idx] = { ...line, days: Math.max(1, Number(e.target.value)) };
                            setVehicleLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                      {line.pricingMode === 'package' ? (
                        <div>
                          <label className="block text-[10px] text-slate-500">Package (INR)</label>
                          <input
                            type="number"
                            min={0}
                            value={line.packageRate}
                            onChange={(e) => {
                              const next = [...vehicleLines];
                              next[idx] = { ...line, packageRate: Math.max(0, Number(e.target.value)) };
                              setVehicleLines(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                          />
                        </div>
                      ) : line.pricingMode === 'per_km' ? (
                        <div>
                          <label className="block text-[10px] text-slate-500">Est. Km × Rate</label>
                          <div className="flex gap-1">
                            <input
                              type="number"
                              min={0}
                              value={line.estimatedKm}
                              onChange={(e) => {
                                const next = [...vehicleLines];
                                next[idx] = { ...line, estimatedKm: Math.max(0, Number(e.target.value)) };
                                setVehicleLines(next);
                              }}
                              placeholder="Km"
                              className="w-1/2 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-xs"
                            />
                            <input
                              type="number"
                              min={0}
                              value={line.ratePerKm}
                              onChange={(e) => {
                                const next = [...vehicleLines];
                                next[idx] = { ...line, ratePerKm: Math.max(0, Number(e.target.value)) };
                                setVehicleLines(next);
                              }}
                              placeholder="₹/km"
                              className="w-1/2 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-xs"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[10px] text-slate-500">Rate / Day (INR)</label>
                          <input
                            type="number"
                            min={0}
                            value={line.ratePerDay}
                            onChange={(e) => {
                              const next = [...vehicleLines];
                              next[idx] = { ...line, ratePerDay: Math.max(0, Number(e.target.value)) };
                              setVehicleLines(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-[10px] text-slate-500">Driver / Day</label>
                        <input
                          type="number"
                          min={0}
                          value={line.driverAllowancePerDay}
                          onChange={(e) => {
                            const next = [...vehicleLines];
                            next[idx] = { ...line, driverAllowancePerDay: Math.max(0, Number(e.target.value)) };
                            setVehicleLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">Parking / Toll</label>
                        <input
                          type="number"
                          min={0}
                          value={line.parkingToll}
                          onChange={(e) => {
                            const next = [...vehicleLines];
                            next[idx] = { ...line, parkingToll: Math.max(0, Number(e.target.value)) };
                            setVehicleLines(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                    <div className="text-right text-xs font-bold text-slate-900">
                      Vehicle Subtotal: {formatINR(calculateVehicleLineTotal(line))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section D: Extras, Permits, Sightseeing & Adjustments */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                4. Sightseeing, Permits, Meals, Markup & Discounts
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {pricingRules
                  .filter((r) => r.rule_type !== 'service_charge' && r.rule_type !== 'tax')
                  .slice(0, 4)
                  .map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => addExtraLine(r)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      + {r.rule_name}
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={() => addExtraLine()}
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                >
                  <Plus className="w-3.5 h-3.5" /> Custom Line
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Calculation Mode</label>
                <select
                  value={calculationMode}
                  onChange={(e) => setCalculationMode(e.target.value as 'itemized_fixed' | 'per_person_base')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                >
                  <option value="itemized_fixed">Itemized Fixed Package (Hotels + Vehicles + Extras)</option>
                  <option value="per_person_base">Per-Person Base Tariff + Extras</option>
                </select>
              </div>
              {calculationMode === 'per_person_base' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Per-Person Base Tariff (INR × {pricingBreakdown.totalPersons} pax)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={perPersonBaseRate}
                    onChange={(e) => setPerPersonBaseRate(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                  />
                </div>
              )}
            </div>

            {extraLines.length > 0 && (
              <div className="space-y-2">
                {extraLines.map((ex, idx) => (
                  <div key={ex.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl border border-slate-200 p-2.5">
                    <input
                      value={ex.label}
                      onChange={(e) => {
                        const next = [...extraLines];
                        next[idx] = { ...ex, label: e.target.value };
                        setExtraLines(next);
                      }}
                      className="sm:col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={ex.category}
                      onChange={(e) => {
                        const next = [...extraLines];
                        next[idx] = { ...ex, category: e.target.value as ExtraChargeLine['category'] };
                        setExtraLines(next);
                      }}
                      className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="sightseeing">Sightseeing</option>
                      <option value="pickup_drop">Pickup/Drop</option>
                      <option value="meal">Meals</option>
                      <option value="activity">Activity</option>
                      <option value="parking_toll">Parking/Toll</option>
                      <option value="permit">Permit</option>
                      <option value="other">Other</option>
                    </select>
                    <select
                      value={ex.basis}
                      onChange={(e) => {
                        const next = [...extraLines];
                        next[idx] = { ...ex, basis: e.target.value as ExtraChargeLine['basis'] };
                        setExtraLines(next);
                      }}
                      className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="flat">Flat</option>
                      <option value="per_person">Per Person</option>
                      <option value="per_day">Per Day</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={ex.unitAmount}
                      onChange={(e) => {
                        const next = [...extraLines];
                        next[idx] = { ...ex, unitAmount: Math.max(0, Number(e.target.value)) };
                        setExtraLines(next);
                      }}
                      className="sm:col-span-2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                    />
                    <div className="sm:col-span-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">
                        {formatINR(calculateExtraLineTotal(ex, pricingBreakdown.totalPersons, days))}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExtraLines((prev) => prev.filter((x) => x.id !== ex.id))}
                        className="text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Markup, Discount, Manual Adjustment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Agency Service / Markup
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={serviceChargeType}
                    onChange={(e) => setServiceChargeType(e.target.value as 'flat' | 'percentage')}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="percentage">%</option>
                    <option value="flat">₹</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={serviceChargeValue}
                    onChange={(e) => setServiceChargeValue(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Discount</label>
                <div className="flex gap-1.5">
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'flat' | 'percentage')}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="flat">₹</option>
                    <option value="percentage">%</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Manual Adjustment (+/- ₹)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={manualAdjustment}
                    onChange={(e) => setManualAdjustment(Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                  <input
                    value={manualAdjustmentNote}
                    onChange={(e) => setManualAdjustmentNote(e.target.value)}
                    placeholder="Reason"
                    className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section E: Customizable Day-Wise Itinerary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">5. Day-by-Day Tour Plan</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {customItineraries.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = customItineraries.find((x) => x.id === e.target.value);
                      if (found) applySavedCustomItinerary(found);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <option value="">-- Load Saved Custom Itinerary --</option>
                    {customItineraries.map((ci) => (
                      <option key={ci.id} value={ci.id}>
                        {ci.title} ({ci.nights}N/{ci.days}D)
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (!user || itinerary.length === 0) {
                      showToast('Build or add at least 1 day before saving.', 'error');
                      return;
                    }
                    const defaultTitle = `${nights}N/${days}D ${selectedDestNames.join(' & ') || 'Custom India Tour'}`;
                    const saved = await crmSaveCustomItinerary(user, {
                      title: defaultTitle,
                      destinations_text: selectedDestNames.join(', '),
                      nights,
                      days,
                      category: 'Custom',
                      suggested_per_person: pricingBreakdown.perPersonPrice || 0,
                      highlights: `${hotelsCatalog.length ? 'Hotels & ' : ''}Custom Day Plan`,
                      days_plan: itinerary,
                      inclusions,
                      exclusions,
                      notes: internalNotes,
                    });
                    setCustomItineraries((prev) => [saved, ...prev]);
                    showToast(`Saved "${saved.title}" to Custom Itineraries library!`);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                >
                  Save to Custom Library
                </button>
                <select
                  value={aiTripStyle}
                  onChange={(e) => setAiTripStyle(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
                  title="Trip Type"
                >
                  <option value="Family & Sightseeing">Trip Type: Family & Sightseeing</option>
                  <option value="Honeymoon & Romantic">Trip Type: Honeymoon & Romantic</option>
                  <option value="Adventure & Hills">Trip Type: Adventure & Hills</option>
                  <option value="Luxury & Leisure">Trip Type: Luxury & Leisure</option>
                  <option value="Group / Corporate">Trip Type: Group / Corporate</option>
                </select>
                <select
                  value={itineraryBuildMode}
                  onChange={(e) => setItineraryBuildMode(e.target.value as 'auto' | 'manual' | 'blank')}
                  className="rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-950"
                  title="Choose how to generate itinerary"
                >
                  <option value="auto">Auto Generate (Full Simple English Plan)</option>
                  <option value="manual">Manual Build (From Checked Sightseeing)</option>
                  <option value="blank">Write Myself (Blank Day Cards)</option>
                </select>
                <button
                  type="button"
                  disabled={aiGenerating}
                  onClick={() => handleRunSelectedGenerator()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                >
                  {aiGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                  {aiGenerating ? 'Creating Plan...' : 'Create Tour Plan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAiKeyPrompt((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  title="Optional: Connect personal Google Gemini API key"
                >
                  <KeyRound className="w-3.5 h-3.5" /> {aiKeyInput ? 'Gemini Key Saved' : 'API Key'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setItinerary((prev) => [
                      ...prev,
                      {
                        dayNumber: prev.length + 1,
                        dateLabel: `Day ${prev.length + 1}`,
                        title: `Day ${prev.length + 1} Sightseeing`,
                        location: selectedDestNames[0] || '',
                        description: '',
                        activities: [],
                        seasonalNote: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="w-4 h-4" /> Add Day
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {showAiKeyPrompt && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <KeyRound className="w-3.5 h-3.5" />
                      Connect Google AI Studio API Key (Saved only in this browser)
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAiKeyPrompt(false)}
                      className="text-xs font-semibold text-amber-700 hover:underline"
                    >
                      Dismiss
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    The backend deployment does not have <code>GEMINI_API_KEY</code> set yet. Paste your key once below to run AI directly, or set <code>GEMINI_API_KEY</code> in Cloudflare/Apps Script secrets.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      value={aiKeyInput}
                      onChange={(e) => setAiKeyInput(e.target.value)}
                      placeholder="Paste Google AI Studio key..."
                      className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={aiGenerating || !aiKeyInput.trim()}
                      onClick={() => {
                        const trimmed = aiKeyInput.trim();
                        saveLocalGeminiKey(trimmed);
                        handleAiGenerateQuotation(trimmed);
                      }}
                      className="rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                    >
                      Save & Generate
                    </button>
                  </div>
                </div>
              )}

              {aiWhatsappPitch && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-2 text-sm font-bold text-indigo-900">
                      <Bot className="w-4 h-4" />
                      Ready WhatsApp Message for Customer {aiModelUsed ? `(${aiModelUsed})` : ''}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(aiWhatsappPitch);
                            showToast('WhatsApp message copied!');
                          } catch {
                            showToast('Copy failed — select and copy text manually.', 'error');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Message
                      </button>
                      {(whatsapp || phone) && (
                        <button
                          type="button"
                          onClick={async () => {
                            const targetNum = (whatsapp || phone).trim();
                            if (!user || !waConfig) {
                              const digits = targetNum.replace(/\D/g, '');
                              const waNum = digits.length === 10 ? `91${digits}` : digits;
                              window.open(
                                `https://wa.me/${waNum}?text=${encodeURIComponent(aiWhatsappPitch)}`,
                                '_blank',
                                'noopener,noreferrer'
                              );
                              showToast('Opened WhatsApp message for customer.');
                              return;
                            }
                            const res = await dispatchWhatsAppMessage({
                              user,
                              config: waConfig,
                              recipientType: 'client',
                              recipientName: clientName.trim() || 'Guest',
                              recipientPhone: targetNum,
                              relatedCode: editingQuotationCode || 'AI-DRAFT',
                              message: aiWhatsappPitch,
                            });
                            if (res.mode === 'cloud_api' && res.ok) {
                              showToast(`Sent WhatsApp message directly to ${targetNum}!`);
                            } else if (res.ok) {
                              showToast('Opened WhatsApp message for customer.');
                            } else {
                              showToast(res.error || 'WhatsApp dispatch failed.', 'error');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Send on WhatsApp
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{aiWhatsappPitch}</p>
                </div>
              )}

              {itinerary.map((day, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-teal-700 text-white px-3 py-1 text-sm font-bold">
                      Day {day.dayNumber} • {day.dateLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setItinerary((prev) =>
                          prev
                            .filter((_, i) => i !== idx)
                            .map((d, i) => ({ ...d, dayNumber: i + 1 }))
                        )
                      }
                      className="text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Day Heading</label>
                      <input
                        value={day.title}
                        onChange={(e) => {
                          const next = [...itinerary];
                          next[idx] = { ...day, title: e.target.value };
                          setItinerary(next);
                        }}
                        placeholder="e.g. Gangtok Local Sightseeing"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">City / Place</label>
                      <input
                        value={day.location}
                        onChange={(e) => {
                          const next = [...itinerary];
                          next[idx] = { ...day, location: e.target.value };
                          setItinerary(next);
                        }}
                        placeholder="Location"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Day Plan (Simple English)</label>
                    <textarea
                      rows={3}
                      value={day.description}
                      onChange={(e) => {
                        const next = [...itinerary];
                        next[idx] = { ...day, description: e.target.value };
                        setItinerary(next);
                      }}
                      placeholder="Write simple day plan for the customer..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Places Visited</label>
                      <input
                        value={day.activities.join(', ')}
                        onChange={(e) => {
                          const next = [...itinerary];
                          next[idx] = {
                            ...day,
                            activities: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setItinerary(next);
                        }}
                        placeholder="Sightseeing spots separated by commas"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Travel Tip (Optional)</label>
                      <input
                        value={day.seasonalNote}
                        onChange={(e) => {
                          const next = [...itinerary];
                          next[idx] = { ...day, seasonalNote: e.target.value };
                          setItinerary(next);
                        }}
                        placeholder="Any permit or weather note for guest"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-amber-800"
                      />
                    </div>
                  </div>
                  {availableSightseeingPoints.length > 0 && (
                    <div className="pt-1">
                      <p className="text-xs font-semibold text-slate-600 mb-1.5">
                        Tap places to add into Day {day.dayNumber}:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {availableSightseeingPoints.map((spot) => {
                          const alreadyAdded = day.activities.some(
                            (a) => a.toLowerCase() === spot.toLowerCase()
                          );
                          return (
                            <button
                              key={spot}
                              type="button"
                              onClick={() => {
                                const next = [...itinerary];
                                const nextActs = alreadyAdded
                                  ? day.activities.filter((a) => a.toLowerCase() !== spot.toLowerCase())
                                  : [...day.activities, spot];
                                next[idx] = { ...day, activities: nextActs };
                                setItinerary(next);
                              }}
                              className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                                alreadyAdded
                                  ? 'bg-teal-700 text-white border-teal-700'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {alreadyAdded ? '✓ ' : '+ '}
                              {spot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section F: Inclusions, Exclusions, Terms */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900">6. Included, Not Included &amp; Terms</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">What is Included (Inclusions)</label>
                <textarea
                  rows={5}
                  value={inclusions}
                  onChange={(e) => setInclusions(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">What is Not Included (Exclusions)</label>
                <textarea
                  rows={5}
                  value={exclusions}
                  onChange={(e) => setExclusions(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Booking Terms &amp; Conditions</label>
              <textarea
                rows={4}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Right Sticky Column: Transparent Price Breakdown & PDF Actions */}
        <div className="xl:sticky xl:top-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Transparent Price Breakdown</h2>

            {(pricingBreakdown.hasZeroRateItems || pricingBreakdown.hasEstimateItems) && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  {pricingBreakdown.hasZeroRateItems && (
                    <p>One or more hotel/vehicle rates are ₹0. Verify rates before sending PDF.</p>
                  )}
                  {pricingBreakdown.hasEstimateItems && (
                    <p>Includes admin-marked estimate line(s). Confirm actual permit/union rates.</p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2 text-sm">
              {pricingBreakdown.perPersonBaseTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Base Tariff</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.perPersonBaseTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Hotels ({hotelLines.length})</span>
                <span className="font-semibold">{formatINR(pricingBreakdown.hotelTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Vehicles ({vehicleLines.length})</span>
                <span className="font-semibold">{formatINR(pricingBreakdown.vehicleTotal)}</span>
              </div>
              {pricingBreakdown.sightseeingTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Sightseeing</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.sightseeingTotal)}</span>
                </div>
              )}
              {pricingBreakdown.pickupDropTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Pickup / Drop</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.pickupDropTotal)}</span>
                </div>
              )}
              {pricingBreakdown.mealsTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Meals</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.mealsTotal)}</span>
                </div>
              )}
              {pricingBreakdown.activitiesTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Activities</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.activitiesTotal)}</span>
                </div>
              )}
              {pricingBreakdown.parkingTollTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Parking & Tolls</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.parkingTollTotal)}</span>
                </div>
              )}
              {pricingBreakdown.permitTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Permits</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.permitTotal)}</span>
                </div>
              )}
              {pricingBreakdown.otherTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Other</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.otherTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-2">
                <span className="text-slate-700 font-medium">Base Subtotal</span>
                <span className="font-bold">{formatINR(pricingBreakdown.baseSubtotal)}</span>
              </div>
              {pricingBreakdown.serviceChargeAmount > 0 && (
                <div className="flex justify-between text-teal-800">
                  <span>Service / Markup</span>
                  <span className="font-semibold">+ {formatINR(pricingBreakdown.serviceChargeAmount)}</span>
                </div>
              )}
              {pricingBreakdown.discountAmount > 0 && (
                <div className="flex justify-between text-rose-700">
                  <span>Discount</span>
                  <span className="font-semibold">- {formatINR(pricingBreakdown.discountAmount)}</span>
                </div>
              )}
              {pricingBreakdown.manualAdjustment !== 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>Adjustment</span>
                  <span className="font-semibold">{formatINR(pricingBreakdown.manualAdjustment)}</span>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-white space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="text-xs uppercase text-slate-300">Final Package Price</span>
                <span className="text-2xl font-bold text-teal-300">
                  {formatINR(pricingBreakdown.finalPackagePrice)}
                </span>
              </div>
              <div className="flex justify-between items-baseline text-xs text-slate-300">
                <span>Per Person ({pricingBreakdown.totalPersons} Pax)</span>
                <span className="font-semibold text-white">
                  {formatINR(pricingBreakdown.perPersonPrice)}
                </span>
              </div>
            </div>

            {/* Assigned Sales Staff (for Monthly Revenue & Incentive Share) */}
            {staffList.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assigned Staff (Revenue &amp; Incentive Attribution)
                </label>
                <select
                  value={assignedStaffId}
                  onChange={(e) => setAssignedStaffId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 24+ Selectable PDF Templates */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
              <PdfTemplateSelector
                compact
                value={selectedPdfTemplate}
                onChange={(tplId) => setSelectedPdfTemplate(tplId)}
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Include Tour Place Photos in PDF</span>
                <input
                  type="checkbox"
                  checked={includeDestinationImages}
                  onChange={(e) => setIncludeDestinationImages(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
              </label>
              {includeDestinationImages && selectedVisuals.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5">
                  {selectedVisuals.map((v) => (
                    <div key={v.url + v.caption} className="rounded-lg overflow-hidden border border-slate-200 bg-white">
                      <img src={v.url} alt={v.caption} className="h-12 w-full object-cover" />
                      <p className="truncate px-1 py-0.5 text-[9px] font-medium text-slate-600 text-center">
                        {v.caption.split('•')[0].trim()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800 shadow-sm disabled:opacity-60"
              >
                <FileText className="w-4 h-4" />
                {saving
                  ? 'Saving & Building PDF...'
                  : editingQuotationId
                    ? 'Update Quotation & Download PDF'
                    : 'Save Summary & Download PDF'}
              </button>

              {editingQuotationId && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveQuotation('create')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-teal-600 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 disabled:opacity-60"
                >
                  <CopyPlus className="w-3.5 h-3.5" />
                  Save as New Copy & Download PDF
                </button>
              )}

              <button
                type="button"
                onClick={async () => {
                  await generateQuotationPdf(
                    buildPdfPayload(editingQuotationCode || 'DRAFT-PREVIEW', editingQuotationDate || today),
                    branding
                  );
                  showToast('Draft preview PDF downloaded locally (not saved to database).', 'info');
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                Download Draft PDF (Without Saving)
              </button>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              PDFs are generated 100% in your browser and never stored on Cloudflare servers.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
};
