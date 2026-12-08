export type OcrMode = 'hybrid' | 'azure_only' | 'local_only';

export type DataMode = 'sandbox' | 'live';

export type DocumentType =
  | 'vat_certificate'
  | 'cr_certificate'
  | 'national_address'
  | 'other_document'
  | 'unknown_document';

export type OcrEngineUsed =
  | 'PyMuPDF Direct'
  | 'Azure Read + Layout'
  | 'PaddleOCR'
  | 'Hybrid';

export type FieldStatus =
  | 'ai_populated'
  | 'conflict'
  | 'edited'
  | 'manual'
  | 'empty';

export type IdentificationType =
  | 'Commercial registration number'
  | 'Unified National Number'
  | 'Momra License'
  | 'Other';

export type CustomerStatus = 'Active' | 'Inactive' | 'Blocked';

export type BalanceType = 'Debit' | 'Credit';

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: 'extracted' | 'merged' | 'conflict_resolved' | 'manual_edit' | 'zatca_sync' | 'digit_sync';
  previousValue: string;
  newValue: string;
  source: string;
}

export interface FieldProvenance {
  fieldKey: keyof CustomerFormData;
  documentId: string;
  documentName: string;
  documentType: DocumentType | 'ZATCA Portal' | 'Manual Entry';
  pageNumber: number;
  extractionMethod: OcrEngineUsed | 'ZATCA Lookup' | 'Manual';
  confidence: number;
  rawText: string;
  normalizedValue: string;
  timestamp: string;
  status: FieldStatus;
  editedBy?: string;
  history: AuditEntry[];
}

export interface OcrLayoutBlock {
  page: number;
  label: string;
  text: string;
  confidence: number;
  bbox?: [number, number, number, number];
}

export interface ExtractedDocument {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  pageCount: number;
  documentType: DocumentType;
  engineUsed: OcrEngineUsed;
  uploadedAt: string;
  rawText: string;
  blocks: OcrLayoutBlock[];
  extractedFields: Partial<CustomerFormData>;
  identifiers: {
    vatNo?: string;
    crNo?: string;
    unifiedNationalNo?: string;
    companyNameEn?: string;
    companyNameAr?: string;
  };
}

export interface ConflictOption {
  value: string;
  documentId: string;
  documentName: string;
  documentType: DocumentType;
  pageNumber: number;
  confidence: number;
}

export interface ConflictItem {
  id: string;
  fieldKey: keyof CustomerFormData;
  fieldLabel: string;
  options: ConflictOption[];
  resolvedValue?: string;
}

export interface MissingFieldItem {
  fieldKey: keyof CustomerFormData;
  label: string;
  reason: string;
  severity: 'critical' | 'recommended';
}

export interface DetectedEntity {
  id: string;
  label: string;
  crNo?: string;
  vatNo?: string;
  unifiedNo?: string;
  docIds: string[];
  extractedFields: Partial<CustomerFormData>;
}

export interface CompanyMatchResult {
  status: 'matched' | 'branch_or_mismatch' | 'single_doc' | 'none';
  summary: string;
  matchedBy?: string;
  detectedEntities?: DetectedEntity[];
}

export interface DocumentExtractionResponse {
  documents: ExtractedDocument[];
  matchResult: CompanyMatchResult;
  conflicts: ConflictItem[];
  missingFields: MissingFieldItem[];
  mergedFields: Partial<CustomerFormData>;
  provenanceMap: Record<string, FieldProvenance>;
  isDuplicate?: boolean;
  duplicateOf?: { code: string; name: string };
}

export interface CustomerFormData {
  // Identity Header
  code: string;
  name: string;
  arabicName: string;
  detailsNotes: string;

  // Left Panel — Contact, Tax & Identifiers
  contact: string;
  telephone: string;
  fax: string;
  email: string;
  mobile: string;
  vatNo: string;
  vatNoAr: string;
  plotIdentification: string;
  citySubdivName: string;
  countrySubentity: string;
  identificationType: IdentificationType;
  identificationNo: string;

  // Right Panel — National Address (Bilingual EN / AR)
  buildingNo: string;
  buildingNoAr: string;
  streetName: string;
  streetNameAr: string;
  district: string;
  districtAr: string;
  city: string;
  cityAr: string;
  countryCode: string;
  countryName: string;
  postalCode: string;
  postalCodeAr: string;
  additionalNo: string;
  additionalNoAr: string;
  otherCustomerId: string; // Unified National Number (7xxxxxxxxx)
  otherCustomerIdAr: string;
  neighbourhood: string;
  neighbourhoodAr: string;
  identificationNoSecondary: string;
  identificationNoSecondaryAr: string;

  // Bottom Financial, Credit & Delivery Strip
  creditLimit: number;
  openingBalance: number;
  openingBalanceType: BalanceType;
  creditDays: number;
  custGroup: string;
  custStatus: CustomerStatus;
  fillPendingRecords: boolean;
  deliveryToName: string;
  deliveryDetails: string;
  extraDeliveryLines: string[];
}

export type ExtractedDocTypeLabel =
  | 'VAT Certificate'
  | 'CR Certificate'
  | 'National Address'
  | 'Multi-Doc'
  | 'ZATCA VAT Lookup';

export type ExtractionRecordStatus = 'Extracted' | 'Conflict' | 'Verified';

export interface TaxpayerBranch {
  cityEn?: string;
  cityAr?: string;
  branchName?: string;
  crNumber: string;
}

export interface VatCertificateMetadata {
  vatNumber?: string;
  tin?: string;
  certificateNumber?: string;
  certificateDate?: string;
  effectiveRegistrationDate?: string;
  taxPeriod?: string;
  firstFilingDueDate?: string;
  branches?: TaxpayerBranch[];
}

export interface CustomerRecord extends CustomerFormData {
  id: string;
  updatedAt: string;
  sourceDocument?: string;
  docTypeLabel?: ExtractedDocTypeLabel;
  extractionStatus?: ExtractionRecordStatus;
  conflictCount?: number;
  hasMissingFields?: boolean;
  pendingRecordsCount?: number;
  pendingAmount?: number;
  pendingNote?: string;
  provenance?: Record<string, FieldProvenance>;
  vatMetadata?: VatCertificateMetadata;
  
  /**
   * Indicates which Saudi regulatory authority validated this record's data.
   * - 'moc': Ministry of Commerce (CR validation)
   * - 'spl': Saudi Post Limited (National Address validation)
   * - 'zatca': ZATCA (VAT validation)
   * - undefined/null: No authority validation performed
   */
  validationSource?: 'moc' | 'spl' | 'zatca';
  
  /**
   * Indicates whether this document has been uploaded previously.
   * Used to alert users of duplicate submissions.
   */
  isDuplicate?: boolean;
}

export interface ZatcaFallbackOption {
  id: 'zatca_portal' | 'manual_entry';
  label: string;
  url?: string;
}

export interface ZatcaLookupResponse {
  success: boolean;
  status: 'verified' | 'captcha_required' | 'blocked' | 'partial' | 'not_found' | 'invalid';
  manual_verification?: boolean;
  portal_url?: string;
  vat_no?: string;
  message: string;
  fallback_options?: ZatcaFallbackOption[];
  data?: {
    vatNo?: string;
    vat_number?: string;
    tin?: string;
    certificateNo?: string;
    certificate_number?: string;
    nameEn?: string;
    company_name_en?: string;
    nameAr?: string;
    company_name_ar?: string;
    taxpayerStatus?: string;
    registeredWithVat?: string;
    searchType?: string;
    crNo?: string;
    cr_number?: string;
    city?: string;
  };
}

export interface BackendHealthStatus {
  ok: boolean;
  mode: DataMode;
  service?: string;
  version?: string;
  checkedAt: string;
  latencyMs?: number;
  error?: string;
}

export interface ActivityEntry {
  id: string;
  source: string;
  kind: 'Document Extract' | 'VAT Lookup';
  status: 'Verified' | 'Needs Review' | 'Extracted' | 'Restricted';
  timestamp: string;
  recordId?: string;
}

