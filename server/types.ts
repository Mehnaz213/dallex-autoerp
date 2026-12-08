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

export type ExtractedDocTypeLabel =
  | 'VAT Certificate'
  | 'CR Certificate'
  | 'National Address'
  | 'Multi-Doc'
  | 'ZATCA VAT Lookup';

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

export interface CustomerFormData {
  code: string;
  name: string;
  arabicName: string;
  detailsNotes: string;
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
  identificationType: 'Commercial registration number' | 'Unified National Number' | 'Momra License' | 'Other';
  identificationNo: string;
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
  otherCustomerId: string;
  otherCustomerIdAr: string;
  neighbourhood: string;
  neighbourhoodAr: string;
  identificationNoSecondary: string;
  identificationNoSecondaryAr: string;
  creditLimit: number;
  openingBalance: number;
  openingBalanceType: 'Debit' | 'Credit';
  creditDays: number;
  custGroup: string;
  custStatus: 'Active' | 'Inactive' | 'Blocked';
  fillPendingRecords: boolean;
  deliveryToName: string;
  deliveryDetails: string;
  extraDeliveryLines: string[];
}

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
  status: 'ai_populated' | 'conflict' | 'edited' | 'manual' | 'empty';
  editedBy?: string;
  history: AuditEntry[];
}

export interface CustomerRecord extends CustomerFormData {
  id: string;
  updatedAt: string;
  sourceDocument?: string;
  docTypeLabel?: ExtractedDocTypeLabel;
  extractionStatus?: 'Extracted' | 'Conflict' | 'Verified';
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

export interface OcrLayoutBlock {
  page: number;
  label: string;
  text: string;
  confidence: number;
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
    tin?: string;
    crNo?: string;
    unifiedNationalNo?: string;
    certificateNo?: string;
    companyNameEn?: string;
    companyNameAr?: string;
  };
  vatMetadata?: VatCertificateMetadata;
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

export interface DocumentExtractionResponse {
  documents: ExtractedDocument[];
  matchResult: {
    status: 'matched' | 'branch_or_mismatch' | 'single_doc' | 'none';
    summary: string;
    matchedBy?: string;
    detectedEntities?: DetectedEntity[];
  };
  conflicts: ConflictItem[];
  missingFields: MissingFieldItem[];
  mergedFields: Partial<CustomerFormData>;
  provenanceMap: Record<string, FieldProvenance>;
  canonical: {
    vat_number: string | null;
    tin: string | null;
    certificate_number: string | null;
    certificate_date: string | null;
    effective_registration_date: string | null;
    tax_period: string | null;
    first_filing_due_date: string | null;
    company_name_en: string | null;
    company_name_ar: string | null;
    cr_number: string | null;
    unified_national_number: string | null;
    address_ar: string | null;
    building_no: string | null;
    street_en: string | null;
    street_ar: string | null;
    district_en: string | null;
    district_ar: string | null;
    city_en: string | null;
    city_ar: string | null;
    postal_code: string | null;
    additional_no: string | null;
    branches: TaxpayerBranch[];
  };
  isDuplicate?: boolean;
  duplicateOf?: { code: string; name: string };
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
