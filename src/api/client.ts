import {
  CustomerFormData,
  CustomerRecord,
  DocumentExtractionResponse,
  ZatcaLookupResponse,
} from '../types/erp';
import { toArabicDigits, toWesternDigits } from '../utils/arabicDigits';

const configuredBase = (
  import.meta as unknown as { env?: Record<string, string> }
).env?.VITE_API_BASE_URL?.trim();

export const API_BASE_URL: string = configuredBase || '';

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { message?: string; error?: string; detail?: string };
    return data.message || data.error || data.detail || `${fallback} (HTTP ${res.status})`;
  } catch {
    return `${fallback} (HTTP ${res.status})`;
  }
}

function normalizeExtractionResponse(raw: unknown): DocumentExtractionResponse {
  const obj = (raw || {}) as DocumentExtractionResponse & {
    canonical?: Record<string, unknown>;
  };
  const merged = { ...(obj.mergedFields || {}) } as Partial<CustomerFormData>;
  const c = obj.canonical;

  if (c && typeof c === 'object') {
    if (!merged.name && typeof c.company_name_en === 'string' && c.company_name_en) {
      merged.name = c.company_name_en;
    }
    if (!merged.arabicName && typeof c.company_name_ar === 'string' && c.company_name_ar) {
      merged.arabicName = c.company_name_ar;
    }
    if (!merged.vatNo && typeof c.vat_number === 'string' && c.vat_number) {
      const w = toWesternDigits(c.vat_number);
      merged.vatNo = w;
      merged.vatNoAr = merged.vatNoAr || toArabicDigits(w);
    }
    if (!merged.identificationNo && typeof c.cr_number === 'string' && c.cr_number) {
      const cr = toWesternDigits(c.cr_number);
      merged.identificationNo = cr;
      merged.identificationNoSecondary = merged.identificationNoSecondary || cr;
      merged.identificationNoSecondaryAr = merged.identificationNoSecondaryAr || toArabicDigits(cr);
    }
    if (
      !merged.otherCustomerId &&
      typeof c.unified_national_number === 'string' &&
      c.unified_national_number
    ) {
      const uni = toWesternDigits(c.unified_national_number);
      merged.otherCustomerId = uni;
      merged.otherCustomerIdAr = merged.otherCustomerIdAr || toArabicDigits(uni);
      if (!merged.identificationNo) {
        merged.identificationType = 'Unified National Number';
        merged.identificationNo = uni;
      }
    }
    if (!merged.buildingNo && typeof c.building_no === 'string' && c.building_no) {
      merged.buildingNo = toWesternDigits(c.building_no);
      merged.buildingNoAr = merged.buildingNoAr || toArabicDigits(merged.buildingNo);
    }
    if (!merged.streetName && typeof c.street_en === 'string' && c.street_en) {
      merged.streetName = c.street_en;
    }
    if (!merged.streetNameAr && typeof c.street_ar === 'string' && c.street_ar) {
      merged.streetNameAr = c.street_ar;
    }
    if (!merged.district && typeof c.district_en === 'string' && c.district_en) {
      merged.district = c.district_en;
      merged.neighbourhood = merged.neighbourhood || c.district_en;
      merged.citySubdivName = merged.citySubdivName || c.district_en;
    }
    if (!merged.districtAr && typeof c.district_ar === 'string' && c.district_ar) {
      merged.districtAr = c.district_ar;
      merged.neighbourhoodAr = merged.neighbourhoodAr || c.district_ar;
    }
    if (!merged.city && typeof c.city_en === 'string' && c.city_en) {
      merged.city = c.city_en;
    }
    if (!merged.cityAr && typeof c.city_ar === 'string' && c.city_ar) {
      merged.cityAr = c.city_ar;
    }
    if (!merged.postalCode && typeof c.postal_code === 'string' && c.postal_code) {
      merged.postalCode = toWesternDigits(c.postal_code);
      merged.postalCodeAr = merged.postalCodeAr || toArabicDigits(merged.postalCode);
    }
    if (!merged.additionalNo && typeof c.additional_no === 'string' && c.additional_no) {
      merged.additionalNo = toWesternDigits(c.additional_no);
      merged.additionalNoAr = merged.additionalNoAr || toArabicDigits(merged.additionalNo);
      merged.plotIdentification = merged.plotIdentification || merged.additionalNo;
    }
  }

  for (const key of Object.keys(merged) as Array<keyof CustomerFormData>) {
    if (merged[key] === undefined || merged[key] === null) {
      delete merged[key];
    }
  }

  return {
    documents: Array.isArray(obj.documents) ? obj.documents : [],
    matchResult: obj.matchResult || {
      status: 'single_doc',
      summary: 'Extraction completed.',
    },
    conflicts: Array.isArray(obj.conflicts) ? obj.conflicts : [],
    missingFields: Array.isArray(obj.missingFields) ? obj.missingFields : [],
    mergedFields: merged,
    provenanceMap: obj.provenanceMap || {},
    isDuplicate: obj.isDuplicate || false,
    duplicateOf: obj.duplicateOf,
  };
}

function normalizeVatResponse(raw: unknown): ZatcaLookupResponse {
  const res = (raw || {}) as ZatcaLookupResponse & {
    data?: Record<string, string | undefined>;
  };

  if (!res.data) {
    return res;
  }

  const vatNo = toWesternDigits(res.data.vatNo || res.data.vat_number || res.vat_no || '');
  return {
    ...res,
    data: {
      vatNo,
      vat_number: vatNo,
      nameEn: res.data.nameEn || res.data.company_name_en,
      nameAr: res.data.nameAr || res.data.company_name_ar,
      taxpayerStatus: res.data.taxpayerStatus,
      crNo: res.data.crNo || res.data.cr_number,
      city: res.data.city,
    },
  };
}

export async function fetchCustomers(): Promise<CustomerRecord[]> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/customers`, {}, 8000);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to load extracted data'));
  }
  const data = await res.json();
  return Array.isArray(data) ? (data as CustomerRecord[]) : [];
}

export async function saveCustomerRecord(
  payload: CustomerFormData,
  meta?: Partial<CustomerRecord>
): Promise<CustomerRecord> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/api/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, ...meta }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to save customer record'));
  }
  return (await res.json()) as CustomerRecord;
}

export async function updateCustomerRecord(
  code: string,
  payload: CustomerFormData,
  meta?: Partial<CustomerRecord>
): Promise<CustomerRecord> {
  const res = await fetchWithTimeout(
    `${API_BASE_URL}/api/customers/${encodeURIComponent(code)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, ...meta }),
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to update customer record'));
  }
  return (await res.json()) as CustomerRecord;
}

export async function deleteCustomerRecord(code: string): Promise<void> {
  const res = await fetchWithTimeout(
    `${API_BASE_URL}/api/customers/${encodeURIComponent(code)}`,
    {
      method: 'DELETE',
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to delete customer record'));
  }
}

export async function extractDocuments(
  files: File[]
): Promise<DocumentExtractionResponse> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }

  const res = await fetchWithTimeout(
    `${API_BASE_URL}/api/documents/extract`,
    {
      method: 'POST',
      body: formData,
    },
    60000
  );

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Document extraction failed'));
  }

  const json = await res.json();
  return normalizeExtractionResponse(json);
}

export async function lookupVatZatca(
  number: string,
  category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number'
): Promise<ZatcaLookupResponse> {
  const res = await fetchWithTimeout(
    `${API_BASE_URL}/api/vat/lookup`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vat_no: number, category, use_browser: true }),
    },
    120000  // 120 second timeout for browser automation with CAPTCHA solving
  );

  const json = await res.json();
  if (!res.ok && json && typeof json === 'object' && 'status' in json) {
    return normalizeVatResponse(json);
  }
  if (!res.ok) {
    throw new Error(
      (json as { message?: string; error?: string })?.message ||
        `VAT lookup failed (HTTP ${res.status})`
    );
  }

  return normalizeVatResponse(json);
}
