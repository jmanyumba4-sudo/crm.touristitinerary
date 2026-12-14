import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  getDestinationVisual,
  loadCompressedImageDataUrl,
  type DestinationVisual,
} from './destinationImages';
import { getPdfTemplateById } from './pdfTemplates';
import type {
  AgencyBranding,
  GstInvoice,
  HotelBookingLine,
  ItineraryDay,
  PricingBreakdown,
  VehicleBookingLine,
} from '../types';

export interface QuotationPdfPayload {
  quotationCode: string;
  quotationDate: string;
  clientName: string;
  phone: string;
  whatsapp: string;
  email: string;
  destinationsText: string;
  travelStartDate: string;
  travelEndDate: string;
  nights: number;
  days: number;
  adults: number;
  children: number;
  pickupLocation: string;
  dropLocation: string;
  hotels: HotelBookingLine[];
  vehicles: VehicleBookingLine[];
  itinerary: ItineraryDay[];
  pricing: PricingBreakdown;
  inclusions: string;
  exclusions: string;
  termsAndConditions: string;
  bookingInstructions: string;
  includeDestinationImages?: boolean;
  destinationVisuals?: DestinationVisual[];
  templateId?: string;
}

function hexToRgb(hex: string, fallback: [number, number, number] = [15, 118, 110]): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
  if (!m) return fallback;
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

// jsPDF default Helvetica lacks the Unicode rupee glyph; use "INR " for clean rendering.
function pdfMoney(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `INR ${new Intl.NumberFormat('en-IN').format(safe)}`;
}

function formatDateDisplay(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '-';
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function deriveVisualsFromText(destinationsText: string, maxCount = 3): DestinationVisual[] {
  const names = destinationsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: DestinationVisual[] = [];
  for (const name of names) {
    const v = getDestinationVisual(name);
    if (!seen.has(v.url)) {
      seen.add(v.url);
      out.push(v);
    }
    if (out.length >= maxCount) break;
  }
  return out;
}

export async function generateQuotationPdf(
  payload: QuotationPdfPayload,
  branding: AgencyBranding
): Promise<void> {
  // Preload compressed destination photos (same-origin static assets, zero external API calls)
  const shouldIncludeImages = payload.includeDestinationImages !== false;
  const candidateVisuals =
    payload.destinationVisuals && payload.destinationVisuals.length > 0
      ? payload.destinationVisuals.slice(0, 3)
      : deriveVisualsFromText(payload.destinationsText, 3);

  const loadedGallery: Array<{ caption: string; dataUrl: string }> = [];
  if (shouldIncludeImages && candidateVisuals.length > 0) {
    const results = await Promise.all(
      candidateVisuals.map(async (v) => ({
        caption: v.caption,
        dataUrl: await loadCompressedImageDataUrl(v.url),
      }))
    );
    for (const item of results) {
      if (item.dataUrl) {
        loadedGallery.push({ caption: item.caption, dataUrl: item.dataUrl });
      }
    }
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const tpl = getPdfTemplateById(payload.templateId || branding.default_pdf_template);
  const font = tpl.fontFamily;
  const radius = tpl.cardRadius;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const primary: [number, number, number] = tpl.useBrandColors
    ? hexToRgb(branding.primary_color, tpl.primaryRgb)
    : tpl.primaryRgb;
  const secondary: [number, number, number] = tpl.useBrandColors
    ? hexToRgb(branding.secondary_color, tpl.secondaryRgb)
    : tpl.secondaryRgb;
  const accent = tpl.accentRgb;
  const surfaceBg = tpl.surfaceRgb;
  const altRowBg = tpl.altRowRgb;

  // Dynamic Header per Template Layout Style
  let textStartX = margin;
  if (branding.logo_data_url) {
    textStartX = margin + 28;
  }
  const rightBadgeWidth = 56;
  const headerLeftWidth = Math.max(60, pageWidth - margin - rightBadgeWidth - textStartX);

  doc.setFont(font, 'bold');
  doc.setFontSize(15);
  const agencyLines = doc.splitTextToSize(
    branding.agency_name || 'Travel Agency Quotation',
    headerLeftWidth
  ) as string[];

  doc.setFont(font, 'normal');
  doc.setFontSize(8.5);
  const taglineLines = branding.tagline
    ? (doc.splitTextToSize(branding.tagline, headerLeftWidth) as string[])
    : [];
  const contactLine = [
    branding.phone ? `Tel: ${branding.phone}` : '',
    branding.email ? `Email: ${branding.email}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  const contactLines = contactLine
    ? (doc.splitTextToSize(contactLine, headerLeftWidth) as string[])
    : [];
  const addressLines = branding.address
    ? (doc.splitTextToSize(branding.address, headerLeftWidth) as string[])
    : [];

  const headerContentHeight =
    8 +
    agencyLines.length * 5.8 +
    taglineLines.length * 4.2 +
    contactLines.length * 4.2 +
    addressLines.length * 4.2 +
    4;
  const bannerHeight = Math.max(36, headerContentHeight);

  const isMinimalHeader = tpl.headerStyle === 'minimal_stripe';

  if (tpl.headerStyle === 'minimal_stripe') {
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, 4, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, bannerHeight, pageWidth - margin, bannerHeight);
  } else if (tpl.headerStyle === 'split_accent') {
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');
    doc.setFillColor(secondary[0], secondary[1], secondary[2]);
    doc.rect(pageWidth - 68, 0, 68, bannerHeight, 'F');
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, bannerHeight, pageWidth, 1.4, 'F');
  } else if (tpl.headerStyle === 'dark_luxury') {
    doc.setFillColor(secondary[0], secondary[1], secondary[2]);
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, bannerHeight - 1.5, pageWidth, 1.5, 'F');
  } else {
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, bannerHeight, pageWidth, 1.3, 'F');
  }

  if (tpl.headerStyle === 'framed_classic') {
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(0.5);
    doc.rect(5, 5, pageWidth - 10, pageHeight - 10);
  }

  if (branding.logo_data_url) {
    try {
      const imgType = branding.logo_data_url.includes('image/png') ? 'PNG' : 'JPEG';
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin, 6, 23, 23, radius, radius, 'F');
      doc.addImage(branding.logo_data_url, imgType, margin + 1.5, 7.5, 20, 20, undefined, 'FAST');
    } catch {
      textStartX = margin;
    }
  }

  let hy = 11.5;
  doc.setTextColor(isMinimalHeader ? secondary[0] : 255, isMinimalHeader ? secondary[1] : 255, isMinimalHeader ? secondary[2] : 255);
  doc.setFont(font, 'bold');
  doc.setFontSize(15);
  for (const line of agencyLines) {
    doc.text(line, textStartX, hy);
    hy += 5.8;
  }

  doc.setFont(font, 'normal');
  doc.setFontSize(8.5);
  if (isMinimalHeader) doc.setTextColor(71, 85, 105);
  for (const line of taglineLines) {
    doc.text(line, textStartX, hy);
    hy += 4.2;
  }
  for (const line of contactLines) {
    doc.text(line, textStartX, hy);
    hy += 4.2;
  }
  for (const line of addressLines) {
    doc.text(line, textStartX, hy);
    hy += 4.2;
  }

  // Quotation badge on top-right
  doc.setFont(font, 'bold');
  doc.setFontSize(10.5);
  if (isMinimalHeader) {
    doc.setTextColor(primary[0], primary[1], primary[2]);
  } else if (tpl.headerStyle === 'dark_luxury') {
    doc.setTextColor(accent[0], accent[1], accent[2]);
  } else {
    doc.setTextColor(255, 255, 255);
  }
  doc.text(tpl.badgeText, pageWidth - margin, 12, { align: 'right' });

  doc.setFont(font, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(isMinimalHeader ? 71 : 255, isMinimalHeader ? 85 : 255, isMinimalHeader ? 105 : 255);
  doc.text(`Quote ID: ${payload.quotationCode}`, pageWidth - margin, 18, { align: 'right' });
  doc.text(`Date: ${formatDateDisplay(payload.quotationDate)}`, pageWidth - margin, 23, { align: 'right' });
  if (branding.gst_or_reg_no) {
    doc.text(`Reg/GST: ${branding.gst_or_reg_no.slice(0, 26)}`, pageWidth - margin, 28, { align: 'right' });
  }

  let y = bannerHeight + 8;

  // Client & Trip Summary Box with full multi-line wrapping
  const colGap = 8;
  const colWidth = (contentWidth - 8 - colGap) / 2;
  const leftColX = margin + 4;
  const rightColX = leftColX + colWidth + colGap;

  doc.setFont(font, 'normal');
  doc.setFontSize(8.6);
  const lineStep = 4.3;
  const fieldGap = 1.4;

  const leftItems = [
    `Client Name: ${payload.clientName}`,
    `Mobile: ${payload.phone}  |  WhatsApp: ${payload.whatsapp || payload.phone}`,
    `Email: ${payload.email || 'Not provided'}`,
    `Travellers: ${payload.adults} Adult(s)${payload.children > 0 ? `, ${payload.children} Child(ren)` : ''} (Total: ${payload.pricing.totalPersons})`,
  ].map((txt) => doc.splitTextToSize(txt, colWidth) as string[]);

  const rightItems = [
    `Destinations: ${payload.destinationsText || '-'}`,
    `Travel Dates: ${formatDateDisplay(payload.travelStartDate)} to ${formatDateDisplay(payload.travelEndDate)}`,
    `Duration: ${payload.nights} Night(s) / ${payload.days} Day(s)`,
    `Pickup / Drop: ${payload.pickupLocation || '-'} -> ${payload.dropLocation || '-'}`,
  ].map((txt) => doc.splitTextToSize(txt, colWidth) as string[]);

  const calcColHeight = (blocks: string[][]) =>
    blocks.reduce((sum, lines) => sum + lines.length * lineStep + fieldGap, 0);

  const boxHeight = Math.max(
    34,
    11 + Math.max(calcColHeight(leftItems), calcColHeight(rightItems)) + 2.5
  );

  doc.setFillColor(surfaceBg[0], surfaceBg[1], surfaceBg[2]);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, boxHeight, radius, radius, 'FD');

  doc.setTextColor(secondary[0], secondary[1], secondary[2]);
  doc.setFont(font, 'bold');
  doc.setFontSize(9.5);
  doc.text('CLIENT & TRIP OVERVIEW', leftColX, y + 6.5);

  doc.setFont(font, 'normal');
  doc.setFontSize(8.6);

  let ly = y + 12.5;
  for (const lines of leftItems) {
    for (const line of lines) {
      doc.text(line, leftColX, ly);
      ly += lineStep;
    }
    ly += fieldGap;
  }

  let ry = y + 12.5;
  for (const lines of rightItems) {
    for (const line of lines) {
      doc.text(line, rightColX, ry);
      ry += lineStep;
    }
    ry += fieldGap;
  }

  y += boxHeight + 5;

  // Highlighted Package Price Banner
  const priceBoxColor = tpl.headerStyle === 'dark_luxury' ? secondary : primary;
  doc.setFillColor(priceBoxColor[0], priceBoxColor[1], priceBoxColor[2]);
  doc.roundedRect(margin, y, contentWidth, 16, radius, radius, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont(font, 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL QUOTED PACKAGE PRICE', margin + 5, y + 6.2);
  doc.setFontSize(13.5);
  doc.text(pdfMoney(payload.pricing.finalPackagePrice), margin + 5, y + 12.5);

  doc.setFontSize(9.5);
  doc.text('PER PERSON (APPROX.)', pageWidth - margin - 5, y + 6.2, { align: 'right' });
  doc.setFontSize(12);
  doc.text(pdfMoney(payload.pricing.perPersonPrice), pageWidth - margin - 5, y + 12.5, { align: 'right' });

  y += 22;

  // Visual Tour Highlights (Destination Image Showcase)
  if (loadedGallery.length > 0) {
    if (y > pageHeight - 52) {
      doc.addPage();
      y = 16;
    }

    doc.setTextColor(secondary[0], secondary[1], secondary[2]);
    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.text('DESTINATION HIGHLIGHTS', margin, y);
    y += 3;

    const count = loadedGallery.length;
    const gap = 4;
    const cardW = (contentWidth - gap * (count - 1)) / count;
    const imgH = Math.min(34, cardW * 0.5625);
    const captionH = 8;

    loadedGallery.forEach((item, idx) => {
      const cardX = margin + idx * (cardW + gap);
      doc.setFillColor(surfaceBg[0], surfaceBg[1], surfaceBg[2]);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cardX, y, cardW, imgH + captionH, radius, radius, 'FD');

      try {
        doc.addImage(item.dataUrl, 'JPEG', cardX + 0.8, y + 0.8, cardW - 1.6, imgH - 0.8, undefined, 'FAST');
      } catch {
        // ignore if image fails
      }

      doc.setTextColor(secondary[0], secondary[1], secondary[2]);
      doc.setFont(font, 'bold');
      doc.setFontSize(7.5);
      const capLines = doc.splitTextToSize(item.caption, cardW - 4) as string[];
      doc.text(capLines[0] || '', cardX + cardW / 2, y + imgH + 5, { align: 'center' });
    });

    y += imgH + captionH + 7;
  }

  // Hotels Table
  if (payload.hotels.length > 0) {
    if (y > pageHeight - 40) {
      doc.addPage();
      y = 16;
    }
    doc.setTextColor(secondary[0], secondary[1], secondary[2]);
    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.text('ACCOMMODATION DETAILS', margin, y);
    y += 2;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [['Destination', 'Hotel Name', 'Category', 'Room Type', 'Meal Plan', 'Rooms x Nights']],
      body: payload.hotels.map((h) => [
        h.destination,
        h.hotelName,
        h.category,
        h.roomType,
        h.mealPlan,
        `${h.rooms} Room(s) x ${h.nights} Night(s)`,
      ]),
      styles: { font: font, fontSize: 8.3, cellPadding: 2.3, overflow: 'linebreak' },
      headStyles: { fillColor: primary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: altRowBg },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Vehicles Table
  if (payload.vehicles.length > 0) {
    if (y > pageHeight - 40) {
      doc.addPage();
      y = 16;
    }
    doc.setTextColor(secondary[0], secondary[1], secondary[2]);
    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.text('TRANSPORT & VEHICLE DETAILS', margin, y);
    y += 2;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [['Vehicle', 'Category', 'Seats', 'Qty', 'Duration / Mode']],
      body: payload.vehicles.map((v) => [
        v.vehicleName,
        v.category,
        `${v.seatingCapacity} Seater`,
        String(v.quantity || 1),
        v.pricingMode === 'package'
          ? `Package (${v.days} Days)`
          : v.pricingMode === 'per_km'
            ? `Approx. ${v.estimatedKm} km`
            : `${v.days} Day(s)`,
      ]),
      styles: { font: font, fontSize: 8.3, cellPadding: 2.3, overflow: 'linebreak' },
      headStyles: { fillColor: secondary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: altRowBg },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Day-Wise Itinerary with clear Sightseeing Points Covered
  if (payload.itinerary.length > 0) {
    if (y > pageHeight - 45) {
      doc.addPage();
      y = 16;
    }
    doc.setTextColor(secondary[0], secondary[1], secondary[2]);
    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.text('DAY-WISE ITINERARY & SIGHTSEEING PLAN', margin, y);
    y += 2;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [['Day & Date', 'Destination & Plan', 'Sightseeing Schedule & Advisory']],
      body: payload.itinerary.map((d) => {
        const acts =
          d.activities.length > 0 ? `\nSightseeing Highlights: ${d.activities.join(' • ')}` : '';
        const note = d.seasonalNote ? `\nAdvisory: ${d.seasonalNote}` : '';
        return [
          `Day ${d.dayNumber}\n${d.dateLabel}`,
          `${d.title}\n(${d.location})`,
          `${d.description}${acts}${note}`,
        ];
      }),
      columnStyles: {
        0: { cellWidth: 25, fontStyle: 'bold' },
        1: { cellWidth: 46, fontStyle: 'bold' },
        2: { cellWidth: 'auto' },
      },
      styles: { font: font, fontSize: 8.2, cellPadding: 2.6, valign: 'top', overflow: 'linebreak' },
      headStyles: { fillColor: primary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: altRowBg },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Price Breakdown Table
  if (y > pageHeight - 60) {
    doc.addPage();
    y = 16;
  }
  doc.setTextColor(secondary[0], secondary[1], secondary[2]);
  doc.setFont(font, 'bold');
  doc.setFontSize(10.5);
  doc.text('PRICE BREAKDOWN', margin, y);
  y += 2;

  const p = payload.pricing;
  const priceRows: Array<[string, string]> = [];
  if (p.perPersonBaseTotal > 0) priceRows.push(['Base Package Tariff', pdfMoney(p.perPersonBaseTotal)]);
  if (p.hotelTotal > 0) priceRows.push(['Accommodation Charges', pdfMoney(p.hotelTotal)]);
  if (p.vehicleTotal > 0) priceRows.push(['Vehicle & Transport Charges', pdfMoney(p.vehicleTotal)]);
  if (p.sightseeingTotal > 0) priceRows.push(['Sightseeing Charges', pdfMoney(p.sightseeingTotal)]);
  if (p.pickupDropTotal > 0) priceRows.push(['Airport / Railway Pickup & Drop', pdfMoney(p.pickupDropTotal)]);
  if (p.mealsTotal > 0) priceRows.push(['Meal Charges', pdfMoney(p.mealsTotal)]);
  if (p.activitiesTotal > 0) priceRows.push(['Additional Activities', pdfMoney(p.activitiesTotal)]);
  if (p.parkingTollTotal > 0) priceRows.push(['Parking & Tolls', pdfMoney(p.parkingTollTotal)]);
  if (p.permitTotal > 0) priceRows.push(['Permits & Processing', pdfMoney(p.permitTotal)]);
  if (p.otherTotal > 0) priceRows.push(['Other Expenses', pdfMoney(p.otherTotal)]);
  if (p.serviceChargeAmount > 0) priceRows.push(['Agency Service / Handling Charge', pdfMoney(p.serviceChargeAmount)]);
  if (p.discountAmount > 0) priceRows.push(['Discount Applied', `- ${pdfMoney(p.discountAmount)}`]);
  if (p.manualAdjustment !== 0) {
    priceRows.push([
      `Adjustment${p.manualAdjustmentNote ? ` (${p.manualAdjustmentNote})` : ''}`,
      `${p.manualAdjustment >= 0 ? '' : '- '}${pdfMoney(Math.abs(p.manualAdjustment))}`,
    ]);
  }
  priceRows.push(['TOTAL PACKAGE PRICE', pdfMoney(p.finalPackagePrice)]);
  priceRows.push([`Per Person Price (${p.totalPersons} Travellers)`, pdfMoney(p.perPersonPrice)]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    tableWidth: contentWidth,
    head: [['Component', 'Amount (INR)']],
    body: priceRows,
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 48, halign: 'right', fontStyle: 'bold' },
    },
    styles: { font: font, fontSize: 8.5, cellPadding: 2.4, overflow: 'linebreak' },
    headStyles: { fillColor: secondary, textColor: 255 },
    didParseCell: (data) => {
      if (data.row.index >= priceRows.length - 2 && data.section === 'body') {
        data.cell.styles.fillColor = surfaceBg;
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Inclusions & Exclusions
  const addTextBlock = (title: string, text: string) => {
    if (!text.trim()) return;
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 16;
    }
    doc.setTextColor(primary[0], primary[1], primary[2]);
    doc.setFont(font, 'bold');
    doc.setFontSize(10);
    doc.text(title, margin, y);
    y += 4.5;

    doc.setTextColor(51, 65, 85);
    doc.setFont(font, 'normal');
    doc.setFontSize(8.3);
    const lines = doc.splitTextToSize(text.trim(), contentWidth);
    for (const line of lines) {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 16;
      }
      doc.text(line, margin, y);
      y += 4.1;
    }
    y += 3.5;
  };

  addTextBlock('INCLUSIONS', payload.inclusions);
  addTextBlock('EXCLUSIONS', payload.exclusions);
  addTextBlock('TERMS & CONDITIONS', payload.termsAndConditions);
  addTextBlock('BOOKING INSTRUCTIONS', payload.bookingInstructions);

  // Page Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont(font, 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const rawFooter = `${branding.pdf_footer_text || branding.agency_name || ''} • Template #${tpl.number} (${tpl.name})`;
    const footerLines = doc.splitTextToSize(rawFooter, contentWidth - 28) as string[];
    doc.text(footerLines.slice(0, 2), margin, pageHeight - 9.5);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const safeClient = payload.clientName.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 30);
  const fileName = `${payload.quotationCode}_${safeClient}.pdf`;
  doc.save(fileName);
}

export function generateGstInvoicePdf(invoice: GstInvoice, branding: AgencyBranding): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const primary = hexToRgb(branding.primary_color, [15, 118, 110]);
  const secondary = hexToRgb(branding.secondary_color, [15, 23, 42]);

  doc.setFillColor(primary[0], primary[1], primary[2]);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(branding.agency_name || 'Travel Agency', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Agency GSTIN: ${invoice.agency_gstin || branding.gst_or_reg_no || 'Applied / Unregistered'}`, margin, 19);
  doc.text(`State: ${invoice.agency_state || branding.agency_state || 'India'}  |  Ph: ${branding.phone || '-'}`, margin, 24);
  doc.text(`Address: ${(branding.address || '').slice(0, 65)}`, margin, 29);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TAX INVOICE', pageWidth - margin, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Invoice No: ${invoice.invoice_number}`, pageWidth - margin, 19, { align: 'right' });
  doc.text(`Date: ${formatDateDisplay(invoice.invoice_date)}`, pageWidth - margin, 24, { align: 'right' });
  doc.text(`GST Month: ${invoice.tax_month}`, pageWidth - margin, 29, { align: 'right' });

  let y = 42;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

  doc.setTextColor(secondary[0], secondary[1], secondary[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('BILL TO (CLIENT DETAILS)', margin + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Name: ${invoice.client_name}`, margin + 4, y + 12.5);
  doc.text(`Phone: ${invoice.client_phone || '-'}  |  Email: ${invoice.client_email || '-'}`, margin + 4, y + 17.5);
  doc.text(`Client GSTIN: ${invoice.client_gstin || 'B2C Consumer'}  |  Place of Supply: ${invoice.client_state || '-'}`, margin + 4, y + 22.5);

  y += 35;
  const taxLines: Array<[string, string]> = [
    ['SAC / HSN Code', invoice.sac_code || '998552 (Tour Operator Services)'],
    ['Particulars / Tour Package Description', invoice.description || 'Tour Package Services'],
    ['Taxable Value', pdfMoney(invoice.taxable_amount)],
  ];
  if (invoice.tax_mode === 'cgst_sgst') {
    taxLines.push([`CGST @ ${(invoice.gst_rate / 2).toFixed(2)}%`, pdfMoney(invoice.cgst_amount)]);
    taxLines.push([`SGST @ ${(invoice.gst_rate / 2).toFixed(2)}%`, pdfMoney(invoice.sgst_amount)]);
  } else {
    taxLines.push([`IGST @ ${invoice.gst_rate}%`, pdfMoney(invoice.igst_amount)]);
  }
  taxLines.push(['Total GST Tax Payable', pdfMoney(invoice.total_tax)]);
  taxLines.push(['GRAND INVOICE TOTAL (INR)', pdfMoney(invoice.grand_total)]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    tableWidth: contentWidth,
    head: [['Description', 'Amount / Value']],
    body: taxLines,
    columnStyles: { 0: { cellWidth: 'auto' }, 1: { cellWidth: 55, halign: 'right', fontStyle: 'bold' } },
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: secondary, textColor: 255 },
    didParseCell: (data) => {
      if (data.row.index >= taxLines.length - 2 && data.section === 'body') {
        data.cell.styles.fillColor = [240, 253, 250];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Payment Status: ${invoice.payment_status.toUpperCase()}  |  GST Return Status (${invoice.tax_month}): ${
      invoice.gst_filing_status === 'paid_and_filed' ? 'PAID & FILED' : 'PENDING FILING'
    }`,
    margin,
    y
  );
  if (invoice.notes) {
    doc.text(`Notes: ${invoice.notes}`, margin, y + 6);
  }

  doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
  doc.setFontSize(7.5);
  doc.text(
    `Authorized Signatory — ${branding.agency_name} • Computer-generated Tax Invoice`,
    margin,
    pageHeight - 10
  );

  const safeClient = invoice.client_name.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 25);
  doc.save(`${invoice.invoice_number}_${safeClient}_GST.pdf`);
}

export function generateStaffIncentivePdf(
  params: {
    monthLabel: string;
    staffName: string;
    staffEmail: string;
    bookingsCount: number;
    confirmedRevenue: number;
    ruleLabel: string;
    baseIncentive: number;
    targetBonus: number;
    totalIncentive: number;
    payoutStatus: string;
    bookings: Array<{
      quoteCode: string;
      date: string;
      client: string;
      destination: string;
      amount: number;
    }>;
  },
  branding: AgencyBranding
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const primary = hexToRgb(branding.primary_color, [15, 118, 110]);

  doc.setFillColor(primary[0], primary[1], primary[2]);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`${branding.agency_name || 'Travel Agency'} — Staff Revenue & Incentive Slip`, margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Period: ${params.monthLabel}  |  Staff: ${params.staffName} (${params.staffEmail || '-'})`, margin, 21);

  autoTable(doc, {
    startY: 38,
    margin: { left: margin, right: margin },
    head: [['Metric', 'Value']],
    body: [
      ['Confirmed Bookings', String(params.bookingsCount)],
      ['Confirmed Tour Revenue', pdfMoney(params.confirmedRevenue)],
      ['Commission / Incentive Formula', params.ruleLabel],
      ['Base Incentive Earned', pdfMoney(params.baseIncentive)],
      ['Monthly Target Achievement Bonus', pdfMoney(params.targetBonus)],
      ['TOTAL PAYABLE INCENTIVE', pdfMoney(params.totalIncentive)],
      ['Payout Status', params.payoutStatus.toUpperCase()],
    ],
    styles: { fontSize: 9, cellPadding: 2.8 },
    headStyles: { fillColor: primary, textColor: 255 },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
  });

  const nextY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  if (params.bookings.length > 0) {
    autoTable(doc, {
      startY: nextY,
      margin: { left: margin, right: margin },
      head: [['Quote ID', 'Date', 'Client', 'Destination', 'Booking Value']],
      body: params.bookings.map((b) => [
        b.quoteCode,
        formatDateDisplay(b.date),
        b.client,
        b.destination,
        pdfMoney(b.amount),
      ]),
      styles: { fontSize: 8.2, cellPadding: 2.3 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      columnStyles: { 4: { halign: 'right', fontStyle: 'bold' } },
    });
  }

  const safeStaff = params.staffName.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 25);
  doc.save(`Incentive_${safeStaff}_${params.monthLabel.replace(/\s+/g, '_')}.pdf`);
}
