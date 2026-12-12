import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  getDestinationVisual,
  loadCompressedImageDataUrl,
  type DestinationVisual,
} from './destinationImages';
import type {
  AgencyBranding,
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

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const primary = hexToRgb(branding.primary_color, [15, 118, 110]);
  const secondary = hexToRgb(branding.secondary_color, [15, 23, 42]);

  // Top Accent Header Banner (dynamically sized to prevent clipping)
  let textStartX = margin;
  if (branding.logo_data_url) {
    textStartX = margin + 28;
  }
  const rightBadgeWidth = 52;
  const headerLeftWidth = Math.max(60, pageWidth - margin - rightBadgeWidth - textStartX);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const agencyLines = doc.splitTextToSize(
    branding.agency_name || 'Travel Agency Quotation',
    headerLeftWidth
  ) as string[];

  doc.setFont('helvetica', 'normal');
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

  doc.setFillColor(primary[0], primary[1], primary[2]);
  doc.rect(0, 0, pageWidth, bannerHeight, 'F');

  // Subtle top gold/accent line for luxury aesthetic
  doc.setFillColor(245, 158, 11);
  doc.rect(0, bannerHeight, pageWidth, 1.2, 'F');

  if (branding.logo_data_url) {
    try {
      const imgType = branding.logo_data_url.includes('image/png') ? 'PNG' : 'JPEG';
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin, 5, 24, 24, 2, 2, 'F');
      doc.addImage(branding.logo_data_url, imgType, margin + 1.5, 6.5, 21, 21, undefined, 'FAST');
    } catch {
      textStartX = margin;
    }
  }

  let hy = 11;
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  for (const line of agencyLines) {
    doc.text(line, textStartX, hy);
    hy += 5.8;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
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
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOUR QUOTATION', pageWidth - margin, 12, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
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

  doc.setFont('helvetica', 'normal');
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

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

  doc.setTextColor(secondary[0], secondary[1], secondary[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('CLIENT & TRIP OVERVIEW', leftColX, y + 6.5);

  doc.setFont('helvetica', 'normal');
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
  doc.setFillColor(primary[0], primary[1], primary[2]);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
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
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('DESTINATION HIGHLIGHTS', margin, y);
    y += 3;

    const count = loadedGallery.length;
    const gap = 4;
    const cardW = (contentWidth - gap * (count - 1)) / count;
    const imgH = Math.min(34, cardW * 0.5625); // 16:9 aspect ratio
    const captionH = 8;

    loadedGallery.forEach((item, idx) => {
      const cardX = margin + idx * (cardW + gap);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cardX, y, cardW, imgH + captionH, 2, 2, 'FD');

      try {
        doc.addImage(item.dataUrl, 'JPEG', cardX + 0.8, y + 0.8, cardW - 1.6, imgH - 0.8, undefined, 'FAST');
      } catch {
        // ignore if image fails
      }

      doc.setTextColor(secondary[0], secondary[1], secondary[2]);
      doc.setFont('helvetica', 'bold');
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
    doc.setFont('helvetica', 'bold');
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
      styles: { fontSize: 8.3, cellPadding: 2.3, overflow: 'linebreak' },
      headStyles: { fillColor: primary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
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
    doc.setFont('helvetica', 'bold');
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
      styles: { fontSize: 8.3, cellPadding: 2.3, overflow: 'linebreak' },
      headStyles: { fillColor: secondary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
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
    doc.setFont('helvetica', 'bold');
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
      styles: { fontSize: 8.2, cellPadding: 2.6, valign: 'top', overflow: 'linebreak' },
      headStyles: { fillColor: primary, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Price Breakdown Table
  if (y > pageHeight - 60) {
    doc.addPage();
    y = 16;
  }
  doc.setTextColor(secondary[0], secondary[1], secondary[2]);
  doc.setFont('helvetica', 'bold');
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
    styles: { fontSize: 8.5, cellPadding: 2.4, overflow: 'linebreak' },
    headStyles: { fillColor: secondary, textColor: 255 },
    didParseCell: (data) => {
      if (data.row.index >= priceRows.length - 2 && data.section === 'body') {
        data.cell.styles.fillColor = [240, 253, 250];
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
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(title, margin, y);
    y += 4.5;

    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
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
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const rawFooter = branding.pdf_footer_text || branding.agency_name || '';
    const footerLines = doc.splitTextToSize(rawFooter, contentWidth - 28) as string[];
    doc.text(footerLines.slice(0, 2), margin, pageHeight - 9.5);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const safeClient = payload.clientName.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 30);
  const fileName = `${payload.quotationCode}_${safeClient}.pdf`;
  doc.save(fileName);
}
