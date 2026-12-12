import type {
  ExtraChargeLine,
  HotelBookingLine,
  PricingBreakdown,
  PricingInput,
  VehicleBookingLine,
} from '../types';

export function roundINR(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100) / 100;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(safe));
}

export function calculateHotelLineTotal(line: HotelBookingLine): number {
  return roundINR(Math.max(0, line.rooms) * Math.max(0, line.nights) * Math.max(0, line.ratePerRoomNight));
}

export function calculateVehicleLineTotal(line: VehicleBookingLine): number {
  const qty = Math.max(1, line.quantity || 1);
  let transportCost = 0;

  if (line.pricingMode === 'package') {
    transportCost = Math.max(0, line.packageRate);
  } else if (line.pricingMode === 'per_km') {
    transportCost = Math.max(0, line.estimatedKm) * Math.max(0, line.ratePerKm);
  } else {
    transportCost = Math.max(0, line.days) * Math.max(0, line.ratePerDay);
  }

  const driverTotal = Math.max(0, line.days) * Math.max(0, line.driverAllowancePerDay);
  const parkingToll = Math.max(0, line.parkingToll);
  return roundINR((transportCost + driverTotal + parkingToll) * qty);
}

export function calculateExtraLineTotal(
  line: ExtraChargeLine,
  totalPersons: number,
  days: number
): number {
  const unit = Math.max(0, line.unitAmount);
  if (line.basis === 'per_person') {
    return roundINR(unit * Math.max(1, totalPersons));
  }
  if (line.basis === 'per_day') {
    return roundINR(unit * Math.max(1, days));
  }
  return roundINR(unit);
}

export function calculatePackagePricing(input: PricingInput): PricingBreakdown {
  const totalPersons = Math.max(1, Math.round((input.adults || 0) + (input.children || 0)));
  const days = Math.max(1, Math.round(input.days || 1));

  let hotelTotal = 0;
  let hasZeroRateItems = false;
  let hasEstimateItems = false;

  for (const h of input.hotels) {
    if (h.ratePerRoomNight <= 0) hasZeroRateItems = true;
    if (h.isEstimate) hasEstimateItems = true;
    hotelTotal += calculateHotelLineTotal(h);
  }

  let vehicleTotal = 0;
  for (const v of input.vehicles) {
    const baseRate =
      v.pricingMode === 'package'
        ? v.packageRate
        : v.pricingMode === 'per_km'
          ? v.ratePerKm
          : v.ratePerDay;
    if (baseRate <= 0) hasZeroRateItems = true;
    if (v.isEstimate) hasEstimateItems = true;
    vehicleTotal += calculateVehicleLineTotal(v);
  }

  let sightseeingTotal = 0;
  let pickupDropTotal = 0;
  let mealsTotal = 0;
  let activitiesTotal = 0;
  let parkingTollTotal = 0;
  let permitTotal = 0;
  let otherTotal = 0;

  for (const extra of input.extras) {
    if (extra.isEstimate && extra.unitAmount > 0) hasEstimateItems = true;
    const amt = calculateExtraLineTotal(extra, totalPersons, days);
    switch (extra.category) {
      case 'sightseeing':
        sightseeingTotal += amt;
        break;
      case 'pickup_drop':
        pickupDropTotal += amt;
        break;
      case 'meal':
        mealsTotal += amt;
        break;
      case 'activity':
        activitiesTotal += amt;
        break;
      case 'parking_toll':
        parkingTollTotal += amt;
        break;
      case 'permit':
        permitTotal += amt;
        break;
      default:
        otherTotal += amt;
    }
  }

  const perPersonBaseTotal =
    input.calculationMode === 'per_person_base'
      ? roundINR(Math.max(0, input.perPersonBaseRate) * totalPersons)
      : 0;

  const baseSubtotal = roundINR(
    perPersonBaseTotal +
      hotelTotal +
      vehicleTotal +
      sightseeingTotal +
      pickupDropTotal +
      mealsTotal +
      activitiesTotal +
      parkingTollTotal +
      permitTotal +
      otherTotal
  );

  const serviceChargeAmount =
    input.serviceChargeType === 'percentage'
      ? roundINR((baseSubtotal * Math.max(0, input.serviceChargeValue)) / 100)
      : roundINR(Math.max(0, input.serviceChargeValue));

  const preDiscount = roundINR(baseSubtotal + serviceChargeAmount);

  const discountAmount =
    input.discountType === 'percentage'
      ? roundINR((preDiscount * Math.max(0, input.discountValue)) / 100)
      : roundINR(Math.max(0, input.discountValue));

  const manualAdjustment = roundINR(input.manualAdjustment || 0);
  const finalPackagePrice = Math.max(0, roundINR(preDiscount - discountAmount + manualAdjustment));
  const perPersonPrice = roundINR(finalPackagePrice / totalPersons);

  return {
    totalPersons,
    hotelTotal: roundINR(hotelTotal),
    vehicleTotal: roundINR(vehicleTotal),
    sightseeingTotal: roundINR(sightseeingTotal),
    pickupDropTotal: roundINR(pickupDropTotal),
    mealsTotal: roundINR(mealsTotal),
    activitiesTotal: roundINR(activitiesTotal),
    parkingTollTotal: roundINR(parkingTollTotal),
    permitTotal: roundINR(permitTotal),
    otherTotal: roundINR(otherTotal),
    perPersonBaseTotal,
    baseSubtotal,
    serviceChargeAmount,
    discountAmount,
    manualAdjustment,
    manualAdjustmentNote: input.manualAdjustmentNote || '',
    finalPackagePrice,
    perPersonPrice,
    hasZeroRateItems,
    hasEstimateItems,
  };
}
