import writeXlsxFile from 'write-excel-file';

export interface ClientExportRow {
  inquiry_code: string;
  client_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  destinations_text: string;
  travel_start_date: string;
  travel_end_date: string;
  nights: number;
  days: number;
  total_persons: number;
  latest_quoted_price: number | null;
  latest_quotation_date: string | null;
  latest_quotation_status: string | null;
  status: string;
  internal_notes: string;
}

function sanitizeCsvCell(val: unknown): string {
  const str = val === null || val === undefined ? '' : String(val);
  // Neutralize CSV/Excel formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportClientsToCsv(rows: ClientExportRow[], filename = 'client_records.csv'): void {
  const headers = [
    'Inquiry ID',
    'Client Name',
    'Phone Number',
    'WhatsApp Number',
    'Email',
    'Destination',
    'Travel Start Date',
    'Travel End Date',
    'Nights',
    'Days',
    'Number of Persons',
    'Quoted Package Price (INR)',
    'Quotation Date',
    'Quotation Status',
    'Inquiry Status',
    'Internal Notes',
  ];

  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.inquiry_code,
        r.client_name,
        r.phone,
        r.whatsapp,
        r.email || '',
        r.destinations_text,
        r.travel_start_date,
        r.travel_end_date,
        r.nights,
        r.days,
        r.total_persons,
        r.latest_quoted_price ?? '',
        r.latest_quotation_date ?? '',
        r.latest_quotation_status ?? '',
        r.status,
        r.internal_notes || '',
      ]
        .map(sanitizeCsvCell)
        .join(',')
    ),
  ];

  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportClientsToXlsx(
  rows: ClientExportRow[],
  filename = 'client_records.xlsx'
): Promise<void> {
  const headers = [
    'Inquiry ID',
    'Client Name',
    'Phone Number',
    'WhatsApp Number',
    'Email',
    'Destination',
    'Travel Start',
    'Travel End',
    'Nights',
    'Days',
    'Persons',
    'Quoted Price (INR)',
    'Quotation Date',
    'Quotation Status',
    'Inquiry Status',
    'Internal Notes',
  ];

  const headerRow = headers.map((h) => ({
    value: h,
    fontWeight: 'bold' as const,
    backgroundColor: '#0f766e',
    color: '#ffffff',
  }));

  const dataRows = rows.map((r) => [
    { type: String, value: r.inquiry_code || '' },
    { type: String, value: r.client_name || '' },
    { type: String, value: r.phone || '' },
    { type: String, value: r.whatsapp || '' },
    { type: String, value: r.email || '' },
    { type: String, value: r.destinations_text || '' },
    { type: String, value: r.travel_start_date || '' },
    { type: String, value: r.travel_end_date || '' },
    { type: Number, value: Number(r.nights || 0) },
    { type: Number, value: Number(r.days || 0) },
    { type: Number, value: Number(r.total_persons || 0) },
    { type: Number, value: Number(r.latest_quoted_price || 0) },
    { type: String, value: r.latest_quotation_date || '' },
    { type: String, value: r.latest_quotation_status || '' },
    { type: String, value: r.status || '' },
    { type: String, value: r.internal_notes || '' },
  ]);

  const columns = [
    { width: 20 },
    { width: 22 },
    { width: 16 },
    { width: 16 },
    { width: 24 },
    { width: 28 },
    { width: 14 },
    { width: 14 },
    { width: 8 },
    { width: 8 },
    { width: 10 },
    { width: 18 },
    { width: 15 },
    { width: 16 },
    { width: 14 },
    { width: 32 },
  ];

  await writeXlsxFile([headerRow, ...dataRows], {
    columns,
    fileName: filename,
    sheet: 'Client Records',
  });
}
