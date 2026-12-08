import fs from 'fs';
import path from 'path';
import type { CustomerRecord } from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'customers.json');

// In-memory cache for faster lookups
interface CustomerCache {
  records: CustomerRecord[];
  byCode: Map<string, CustomerRecord>;
  byVat: Map<string, CustomerRecord>;
  byCertificate: Map<string, CustomerRecord>;
  byCr: Map<string, CustomerRecord>;
  byUnified: Map<string, CustomerRecord>;
  lastModified: number;
}

let cache: CustomerCache | null = null;

function normalizeIdentifier(value: string): string {
  return value.replace(/\D/g, '');
}

function buildCache(records: CustomerRecord[]): CustomerCache {
  const byCode = new Map<string, CustomerRecord>();
  const byVat = new Map<string, CustomerRecord>();
  const byCertificate = new Map<string, CustomerRecord>();
  const byCr = new Map<string, CustomerRecord>();
  const byUnified = new Map<string, CustomerRecord>();
  
  for (const record of records) {
    // Index by code (lowercase)
    byCode.set(record.code.toLowerCase(), record);
    
    // Index by VAT number (normalized)
    if (record.vatNo) {
      const cleanVat = normalizeIdentifier(record.vatNo);
      if (cleanVat.length === 15 && cleanVat.startsWith('3') && cleanVat.endsWith('3')) {
        byVat.set(cleanVat, record);
      }
    }
    
    // Index by certificate number (normalized)
    if (record.vatMetadata?.certificateNumber) {
      const cleanCert = normalizeIdentifier(record.vatMetadata.certificateNumber);
      if (cleanCert.length === 15 && cleanCert.startsWith('100')) {
        byCertificate.set(cleanCert, record);
      }
    }
    
    // Index by CR number (normalized)
    if (record.identificationNo) {
      const cleanCr = normalizeIdentifier(record.identificationNo);
      if (cleanCr.length === 10) {
        byCr.set(cleanCr, record);
      }
    }
    
    // Index by Unified National Number (normalized)
    if (record.otherCustomerId) {
      const cleanUnified = normalizeIdentifier(record.otherCustomerId);
      if (cleanUnified.length === 10 && cleanUnified.startsWith('7')) {
        byUnified.set(cleanUnified, record);
      }
    }
  }
  
  return {
    records,
    byCode,
    byVat,
    byCertificate,
    byCr,
    byUnified,
    lastModified: Date.now(),
  };
}

function invalidateCache(): void {
  cache = null;
}

function getCache(): CustomerCache {
  if (!cache) {
    const records = readAllUnsafe();
    cache = buildCache(records);
  }
  return cache;
}

function assertSafeDbPath(targetPath: string): void {
  const resolvedBase = path.resolve(DATA_DIR) + path.sep;
  const resolvedTarget = path.resolve(targetPath);
  if (!resolvedTarget.startsWith(resolvedBase)) {
    throw new Error('Unsafe storage path rejected.');
  }
}

function ensureDbInitialized(): void {
  assertSafeDbPath(DB_FILE);
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, '[]\n', 'utf8');
  }
}

function readAllUnsafe(): CustomerRecord[] {
  ensureDbInitialized();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomerRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAllAtomic(records: CustomerRecord[]): void {
  ensureDbInitialized();
  const tmpFile = path.resolve(DATA_DIR, `customers.${process.pid}.${Date.now()}.tmp.json`);
  assertSafeDbPath(tmpFile);
  fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  invalidateCache(); // Clear cache after write
}

export function normalizeCodeParam(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').trim();
}

export function sanitizeCustomerInput(
  input: Record<string, unknown>,
  existing?: CustomerRecord,
  forcePreserveCode = false
): CustomerRecord {
  const str = (key: string, alt?: string): string => {
    const val = input[key] ?? (alt ? input[alt] : undefined);
    if (typeof val === 'string') return val.trim();
    if (typeof val === 'number') return String(val);
    return existing ? String((existing as unknown as Record<string, unknown>)[key] ?? '') : '';
  };

  const num = (key: string, fallback = 0): number => {
    const val = input[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallback;
  };

  // When merging duplicates (forcePreserveCode=true), ALWAYS use the existing code to prevent duplicate codes
  const code = forcePreserveCode && existing?.code
    ? existing.code
    : normalizeCodeParam(str('code')) || existing?.code || `C${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  const extraLinesRaw = input.extraDeliveryLines;
  const extraDeliveryLines = Array.isArray(extraLinesRaw)
    ? extraLinesRaw.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean)
    : existing?.extraDeliveryLines || [];

  return {
    id: (typeof input.id === 'string' && input.id.trim()) || existing?.id || `cust-${code.toLowerCase()}`,
    code,
    name: str('name', 'company_name_en'),
    arabicName: str('arabicName', 'company_name_ar'),
    detailsNotes: str('detailsNotes'),
    contact: str('contact'),
    telephone: str('telephone'),
    fax: str('fax'),
    email: str('email'),
    mobile: str('mobile'),
    vatNo: str('vatNo', 'vat_number'),
    vatNoAr: str('vatNoAr'),
    plotIdentification: str('plotIdentification'),
    citySubdivName: str('citySubdivName'),
    countrySubentity: str('countrySubentity'),
    identificationType:
      (str('identificationType') as CustomerRecord['identificationType']) ||
      'Commercial registration number',
    identificationNo: str('identificationNo', 'cr_number'),
    buildingNo: str('buildingNo', 'building_no'),
    buildingNoAr: str('buildingNoAr'),
    streetName: str('streetName', 'street_en'),
    streetNameAr: str('streetNameAr', 'street_ar'),
    district: str('district', 'district_en'),
    districtAr: str('districtAr', 'district_ar'),
    city: str('city', 'city_en'),
    cityAr: str('cityAr', 'city_ar'),
    countryCode: str('countryCode') || 'SA',
    countryName: str('countryName') || 'KSA',
    postalCode: str('postalCode', 'postal_code'),
    postalCodeAr: str('postalCodeAr'),
    additionalNo: str('additionalNo', 'additional_no'),
    additionalNoAr: str('additionalNoAr'),
    otherCustomerId: str('otherCustomerId', 'unified_national_number'),
    otherCustomerIdAr: str('otherCustomerIdAr'),
    neighbourhood: str('neighbourhood'),
    neighbourhoodAr: str('neighbourhoodAr'),
    identificationNoSecondary: str('identificationNoSecondary') || str('identificationNo', 'cr_number'),
    identificationNoSecondaryAr: str('identificationNoSecondaryAr'),
    creditLimit: num('creditLimit', existing?.creditLimit ?? 0),
    openingBalance: num('openingBalance', existing?.openingBalance ?? 0),
    openingBalanceType: str('openingBalanceType') === 'Credit' ? 'Credit' : 'Debit',
    creditDays: num('creditDays', existing?.creditDays ?? 0),
    custGroup: str('custGroup') || 'Corporate Trade',
    custStatus:
      str('custStatus') === 'Inactive'
        ? 'Inactive'
        : str('custStatus') === 'Blocked'
          ? 'Blocked'
          : 'Active',
    fillPendingRecords: Boolean(input.fillPendingRecords ?? existing?.fillPendingRecords ?? false),
    deliveryToName: str('deliveryToName'),
    deliveryDetails: str('deliveryDetails'),
    extraDeliveryLines,
    updatedAt: now,
    sourceDocument: str('sourceDocument') || existing?.sourceDocument,
    docTypeLabel: (str('docTypeLabel') as CustomerRecord['docTypeLabel']) || existing?.docTypeLabel || 'Multi-Doc',
    extractionStatus:
      (str('extractionStatus') as CustomerRecord['extractionStatus']) ||
      existing?.extractionStatus ||
      'Verified',
    conflictCount: num('conflictCount', existing?.conflictCount ?? 0),
    hasMissingFields: Boolean(input.hasMissingFields ?? existing?.hasMissingFields ?? false),
    pendingRecordsCount: num('pendingRecordsCount', existing?.pendingRecordsCount ?? 0),
    pendingAmount: num('pendingAmount', existing?.pendingAmount ?? 0),
    pendingNote: str('pendingNote') || existing?.pendingNote,
    provenance:
      (input.provenance as CustomerRecord['provenance']) || existing?.provenance,
    vatMetadata:
      (input.vatMetadata as CustomerRecord['vatMetadata']) || existing?.vatMetadata,
    validationSource:
      (str('validationSource') as CustomerRecord['validationSource']) || existing?.validationSource,
    isDuplicate: Boolean(input.isDuplicate ?? existing?.isDuplicate ?? false),
  };
}

export function listCustomers(): CustomerRecord[] {
  return getCache().records;
}

export function getCustomerByCode(code: string): CustomerRecord | null {
  const safe = normalizeCodeParam(code).toLowerCase();
  if (!safe) return null;
  return getCache().byCode.get(safe) || null;
}

export function findCustomerByVat(vatNo: string): CustomerRecord | null {
  const clean = normalizeIdentifier(vatNo);
  if (!clean || clean.length !== 15) return null;
  return getCache().byVat.get(clean) || null;
}

export function findCustomerByCertificateNumber(certNo: string): CustomerRecord | null {
  const clean = normalizeIdentifier(certNo);
  if (!clean || !clean.startsWith('100') || clean.length !== 15) return null;
  return getCache().byCertificate.get(clean) || null;
}

export function findCustomerByCr(crNo: string): CustomerRecord | null {
  const clean = normalizeIdentifier(crNo);
  if (!clean || clean.length !== 10) return null;
  return getCache().byCr.get(clean) || null;
}

export function upsertCustomer(input: Record<string, unknown>): CustomerRecord {
  // Read fresh data from disk to ensure we have the latest state
  const records = readAllUnsafe();
  const requestedCode = typeof input.code === 'string' ? normalizeCodeParam(input.code) : '';
  
  // Check for duplicate before saving using key identifiers
  const vatNo = typeof input.vatNo === 'string' ? normalizeIdentifier(input.vatNo) : '';
  const certNo = typeof input.vatMetadata === 'object' && input.vatMetadata && 'certificateNumber' in input.vatMetadata
    ? normalizeIdentifier(String(input.vatMetadata.certificateNumber || ''))
    : '';
  const crNo = typeof input.identificationNo === 'string' ? normalizeIdentifier(input.identificationNo) : '';
  const unifiedNo = typeof input.otherCustomerId === 'string' ? normalizeIdentifier(input.otherCustomerId) : '';
  
  // Build cache from fresh records (or use existing cache if it's current)
  // The cache will be automatically rebuilt if it was invalidated by a previous write
  const customerCache = getCache();
  let existingRecord: CustomerRecord | undefined;
  
  // Try cache lookups first (O(1) instead of O(n)) - ALWAYS check for duplicates by identifiers
  if (vatNo && vatNo.length === 15) {
    existingRecord = customerCache.byVat.get(vatNo);
  }
  
  if (!existingRecord && certNo && certNo.length === 15 && certNo.startsWith('100')) {
    existingRecord = customerCache.byCertificate.get(certNo);
  }
  
  if (!existingRecord && crNo && crNo.length === 10) {
    existingRecord = customerCache.byCr.get(crNo);
  }
  
  if (!existingRecord && unifiedNo && unifiedNo.length === 10 && unifiedNo.startsWith('7')) {
    existingRecord = customerCache.byUnified.get(unifiedNo);
  }
  
  // If duplicate found by identifiers, UPDATE existing record instead of creating new one
  // This applies EVEN if a new code was requested - prevent duplicate customer codes
  if (existingRecord) {
    console.log(`[MERGE] Updating existing customer ${existingRecord.code} instead of creating duplicate (requested code: ${requestedCode || 'auto'})`);
    const updated = sanitizeCustomerInput(input, existingRecord, true); // forcePreserveCode=true
    const idx = records.findIndex(c => c.code === existingRecord!.code);
    if (idx >= 0) {
      records[idx] = updated;
      writeAllAtomic(records);
      return updated;
    }
  }
  
  // If explicit code provided and no duplicate by identifiers, check if that code exists
  const idx = requestedCode
    ? records.findIndex((c) => c.code.toLowerCase() === requestedCode.toLowerCase())
    : -1;

  const existing = idx >= 0 ? records[idx] : undefined;
  const saved = sanitizeCustomerInput(input, existing);

  if (idx >= 0) {
    records[idx] = saved;
  } else {
    records.unshift(saved);
  }

  writeAllAtomic(records);
  return saved;
}

export function updateCustomer(code: string, input: Record<string, unknown>): CustomerRecord | null {
  const safe = normalizeCodeParam(code).toLowerCase();
  if (!safe) return null;
  const records = readAllUnsafe();
  const idx = records.findIndex((c) => c.code.toLowerCase() === safe);
  if (idx < 0) {
    return upsertCustomer({ ...input, code });
  }
  const updated = sanitizeCustomerInput({ ...input, code: records[idx].code }, records[idx]);
  records[idx] = updated;
  writeAllAtomic(records);
  return updated;
}

export function deleteCustomer(code: string): boolean {
  const safe = normalizeCodeParam(code).toLowerCase();
  if (!safe) return false;
  const records = readAllUnsafe();
  const next = records.filter((c) => c.code.toLowerCase() !== safe);
  if (next.length === records.length) {
    return false;
  }
  writeAllAtomic(next);
  return true;
}

/**
 * Check if a VAT/Certificate/CR number already exists in the repository
 * Returns the existing customer record if found, otherwise null
 * Uses cached indexes for O(1) lookups
 */
export function findDuplicateByIdentifiers(
  vatNo?: string,
  certificateNo?: string,
  crNo?: string,
  unifiedNo?: string
): CustomerRecord | null {
  const customerCache = getCache();
  
  const cleanVat = vatNo ? normalizeIdentifier(vatNo) : '';
  const cleanCert = certificateNo ? normalizeIdentifier(certificateNo) : '';
  const cleanCr = crNo ? normalizeIdentifier(crNo) : '';
  const cleanUnified = unifiedNo ? normalizeIdentifier(unifiedNo) : '';
  
  // Try cache lookups (O(1) each)
  if (cleanVat && cleanVat.length === 15) {
    const found = customerCache.byVat.get(cleanVat);
    if (found) return found;
  }
  
  if (cleanCert && cleanCert.length === 15 && cleanCert.startsWith('100')) {
    const found = customerCache.byCertificate.get(cleanCert);
    if (found) return found;
  }
  
  if (cleanCr && cleanCr.length === 10) {
    const found = customerCache.byCr.get(cleanCr);
    if (found) return found;
  }
  
  if (cleanUnified && cleanUnified.length === 10 && cleanUnified.startsWith('7')) {
    const found = customerCache.byUnified.get(cleanUnified);
    if (found) return found;
  }
  
  return null;
}
