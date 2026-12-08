import {
  ConflictItem,
  CustomerFormData,
  CustomerRecord,
  DocumentExtractionResponse,
  DocumentType,
  ExtractedDocument,
  FieldProvenance,
  MissingFieldItem,
  OcrEngineUsed,
  OcrMode,
  ZatcaLookupResponse,
} from '../types/erp';
import { toArabicDigits, toWesternDigits } from '../utils/arabicDigits';

export const SAUDI_COUNTRIES = [
  { code: 'SA', name: 'KSA', fullName: 'Kingdom of Saudi Arabia' },
  { code: 'AE', name: 'UAE', fullName: 'United Arab Emirates' },
  { code: 'BH', name: 'BHR', fullName: 'Kingdom of Bahrain' },
  { code: 'KW', name: 'KWT', fullName: 'State of Kuwait' },
  { code: 'OM', name: 'OMN', fullName: 'Sultanate of Oman' },
  { code: 'QA', name: 'QAT', fullName: 'State of Qatar' },
];

export const CUSTOMER_GROUPS = [
  'Marine & Industrial',
  'HVAC & Building Tech',
  'Corporate Trade',
  'EPC Contracting',
  'Petrochemical Supply',
  'Logistics & Freight',
];

export const INITIAL_SANDBOX_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'cust-c4343',
    code: 'C4343',
    name: 'Al Nasr Marine Trading Co.',
    arabicName: 'شركة النصر البحري التجارية',
    detailsNotes: 'Registered marine spare parts & offshore logistics supplier. Dammam Port Gate 4 access cleared.',
    contact: 'Tariq Al-Qahtani',
    telephone: '+966 13 842 9100',
    fax: '+966 13 842 9105',
    email: 'accounts@alnasrmarine.sa',
    mobile: '+966 50 482 1190',
    vatNo: '311184148500003',
    vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
    plotIdentification: '7814',
    citySubdivName: 'Al Khalidiyah Al Janubiyah',
    countrySubentity: 'Eastern Province',
    identificationType: 'Commercial registration number',
    identificationNo: '2050110106',
    buildingNo: '3421',
    buildingNoAr: '٣٤٢١',
    streetName: 'King Abdulaziz Street',
    streetNameAr: 'شارع الملك عبدالعزيز',
    district: 'Al Khalidiyah Al Janubiyah',
    districtAr: 'الخالدية الجنوبية',
    city: 'Dammam',
    cityAr: 'الدمام',
    countryCode: 'SA',
    countryName: 'KSA',
    postalCode: '32221',
    postalCodeAr: '٣٢٢٢١',
    additionalNo: '7814',
    additionalNoAr: '٧٨١٤',
    otherCustomerId: '7003522872',
    otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
    neighbourhood: 'Al Khalidiyah Al Janubiyah',
    neighbourhoodAr: 'الخالدية الجنوبية',
    identificationNoSecondary: '2050110106',
    identificationNoSecondaryAr: '٢٠٥٠١١٠١٠٦',
    creditLimit: 450000,
    openingBalance: 84250,
    openingBalanceType: 'Debit',
    creditDays: 45,
    custGroup: 'Marine & Industrial',
    custStatus: 'Active',
    fillPendingRecords: true,
    deliveryToName: 'Al Nasr Marine Warehouse — Dammam 2nd Industrial',
    deliveryDetails: 'Deliveries accepted Sun–Thu 08:00–16:00 with stamped PO.',
    extraDeliveryLines: ['Gate pass required 24h in advance via accounts@alnasrmarine.sa'],
    updatedAt: '2026-11-28T10:15:00Z',
    sourceDocument: 'AlNasr_VAT_Certificate_ZATCA.pdf (+2)',
    docTypeLabel: 'Multi-Doc',
    extractionStatus: 'Verified',
    conflictCount: 0,
    hasMissingFields: false,
    pendingRecordsCount: 2,
    pendingAmount: 84250,
    pendingNote: 'Pending receipt settlement for Inv #INV-2026-8841 & #INV-2026-8890',
    provenance: {
      name: {
        fieldKey: 'name',
        documentId: 'doc-vat-nasr',
        documentName: 'AlNasr_VAT_Certificate_ZATCA.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Hybrid',
        confidence: 0.99,
        rawText: 'Taxpayer Name: Al Nasr Marine Trading Co.',
        normalizedValue: 'Al Nasr Marine Trading Co.',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n1', timestamp: '2026-11-28T10:15:00Z', actor: 'Hybrid', action: 'extracted', previousValue: '', newValue: 'Al Nasr Marine Trading Co.', source: 'AlNasr_VAT_Certificate_ZATCA.pdf (p.1)' }],
      },
      arabicName: {
        fieldKey: 'arabicName',
        documentId: 'doc-vat-nasr',
        documentName: 'AlNasr_VAT_Certificate_ZATCA.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Hybrid',
        confidence: 0.99,
        rawText: 'اسم المكلف: شركة النصر البحري التجارية',
        normalizedValue: 'شركة النصر البحري التجارية',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n2', timestamp: '2026-11-28T10:15:00Z', actor: 'Hybrid', action: 'extracted', previousValue: '', newValue: 'شركة النصر البحري التجارية', source: 'AlNasr_VAT_Certificate_ZATCA.pdf (p.1)' }],
      },
      vatNo: {
        fieldKey: 'vatNo',
        documentId: 'doc-vat-nasr',
        documentName: 'AlNasr_VAT_Certificate_ZATCA.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Hybrid',
        confidence: 0.99,
        rawText: 'VAT Registration Number: 311184148500003',
        normalizedValue: '311184148500003',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n3', timestamp: '2026-11-28T10:15:00Z', actor: 'Hybrid', action: 'extracted', previousValue: '', newValue: '311184148500003', source: 'AlNasr_VAT_Certificate_ZATCA.pdf (p.1)' }],
      },
      identificationNo: {
        fieldKey: 'identificationNo',
        documentId: 'doc-cr-nasr',
        documentName: 'CR_Certificate_2050110106.pdf',
        documentType: 'cr_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.99,
        rawText: 'رقم السجل التجاري: 2050110106',
        normalizedValue: '2050110106',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n4', timestamp: '2026-11-28T10:15:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: '2050110106', source: 'CR_Certificate_2050110106.pdf (p.1)' }],
      },
      otherCustomerId: {
        fieldKey: 'otherCustomerId',
        documentId: 'doc-cr-nasr',
        documentName: 'CR_Certificate_2050110106.pdf',
        documentType: 'cr_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.99,
        rawText: 'الرقم الوطني الموحد: 7003522872',
        normalizedValue: '7003522872',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n5', timestamp: '2026-11-28T10:15:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: '7003522872', source: 'CR_Certificate_2050110106.pdf (p.1)' }],
      },
      buildingNo: {
        fieldKey: 'buildingNo',
        documentId: 'doc-spl-nasr',
        documentName: 'National_Address_SPL_Dammam.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.99,
        rawText: 'Building No: 3421',
        normalizedValue: '3421',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n6', timestamp: '2026-11-28T10:15:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: '3421', source: 'National_Address_SPL_Dammam.png (p.1)' }],
      },
      neighbourhood: {
        fieldKey: 'neighbourhood',
        documentId: 'doc-spl-nasr',
        documentName: 'National_Address_SPL_Dammam.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.98,
        rawText: 'Al Khalidiyah Al Janubiyah',
        normalizedValue: 'Al Khalidiyah Al Janubiyah',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n7', timestamp: '2026-11-28T10:15:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: 'Al Khalidiyah Al Janubiyah', source: 'National_Address_SPL_Dammam.png (p.1)' }],
      },
      postalCode: {
        fieldKey: 'postalCode',
        documentId: 'doc-spl-nasr',
        documentName: 'National_Address_SPL_Dammam.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.99,
        rawText: 'Postal Code: 32221',
        normalizedValue: '32221',
        timestamp: '2026-11-28T10:15:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-n8', timestamp: '2026-11-28T10:15:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: '32221', source: 'National_Address_SPL_Dammam.png (p.1)' }],
      },
    },
  },
  {
    id: 'cust-c1008',
    code: 'C1008',
    name: 'Johnson Controls Arabia',
    arabicName: 'شركة جونسون كنترولز العربية المحدودة',
    detailsNotes: 'Enterprise HVAC, industrial chiller & BMS equipment division.',
    contact: 'Faisal Al-Harbi',
    telephone: '+966 12 618 4400',
    fax: '+966 12 618 4409',
    email: 'ap.saudi@johnsoncontrols.com',
    mobile: '+966 55 319 8820',
    vatNo: '300481927300003',
    vatNoAr: '٣٠٠٤٨١٩٢٧٣٠٠٠٠٣',
    plotIdentification: '6209',
    citySubdivName: 'Al Andalus',
    countrySubentity: 'Makkah Province',
    identificationType: 'Commercial registration number',
    identificationNo: '4030284910',
    buildingNo: '4812',
    buildingNoAr: '٤٨١٢',
    streetName: 'Prince Sultan Road',
    streetNameAr: 'طريق الأمير سلطان',
    district: 'Al Andalus',
    districtAr: 'الأندلس',
    city: 'Jeddah',
    cityAr: 'جدة',
    countryCode: 'SA',
    countryName: 'KSA',
    postalCode: '23326',
    postalCodeAr: '٢٣٣٢٦',
    additionalNo: '6209',
    additionalNoAr: '٦٢٠٩',
    otherCustomerId: '7001928374',
    otherCustomerIdAr: '٧٠٠١٩٢٨٣٧٤',
    neighbourhood: 'Al Andalus',
    neighbourhoodAr: 'الأندلس',
    identificationNoSecondary: '4030284910',
    identificationNoSecondaryAr: '٤٠٣٠٢٨٤٩١٠',
    creditLimit: 1200000,
    openingBalance: 0,
    openingBalanceType: 'Debit',
    creditDays: 60,
    custGroup: 'HVAC & Building Tech',
    custStatus: 'Active',
    fillPendingRecords: false,
    deliveryToName: 'Johnson Controls Arabia — Jeddah Central Logistics Hub',
    deliveryDetails: 'Coordinate unloading dock with Receiving Desk.',
    extraDeliveryLines: [],
    updatedAt: '2026-11-25T14:40:00Z',
    sourceDocument: 'JCA_VAT_Cert_300481927300003.pdf',
    docTypeLabel: 'VAT Certificate',
    extractionStatus: 'Verified',
    conflictCount: 0,
    hasMissingFields: false,
    pendingRecordsCount: 0,
    pendingAmount: 0,
    provenance: {
      name: {
        fieldKey: 'name',
        documentId: 'doc-vat-jca',
        documentName: 'JCA_VAT_Cert_300481927300003.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.99,
        rawText: 'Johnson Controls Arabia',
        normalizedValue: 'Johnson Controls Arabia',
        timestamp: '2026-11-25T14:40:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-j1', timestamp: '2026-11-25T14:40:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: 'Johnson Controls Arabia', source: 'JCA_VAT_Cert_300481927300003.pdf (p.1)' }],
      },
      arabicName: {
        fieldKey: 'arabicName',
        documentId: 'doc-vat-jca',
        documentName: 'JCA_VAT_Cert_300481927300003.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.98,
        rawText: 'شركة جونسون كنترولز العربية المحدودة',
        normalizedValue: 'شركة جونسون كنترولز العربية المحدودة',
        timestamp: '2026-11-25T14:40:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-j2', timestamp: '2026-11-25T14:40:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: 'شركة جونسون كنترولز العربية المحدودة', source: 'JCA_VAT_Cert_300481927300003.pdf (p.1)' }],
      },
      vatNo: {
        fieldKey: 'vatNo',
        documentId: 'doc-vat-jca',
        documentName: 'JCA_VAT_Cert_300481927300003.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.99,
        rawText: '300481927300003',
        normalizedValue: '300481927300003',
        timestamp: '2026-11-25T14:40:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-j3', timestamp: '2026-11-25T14:40:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: '300481927300003', source: 'JCA_VAT_Cert_300481927300003.pdf (p.1)' }],
      },
      identificationNo: {
        fieldKey: 'identificationNo',
        documentId: 'doc-vat-jca',
        documentName: 'JCA_VAT_Cert_300481927300003.pdf',
        documentType: 'vat_certificate',
        pageNumber: 1,
        extractionMethod: 'Azure Read + Layout',
        confidence: 0.97,
        rawText: 'CR: 4030284910',
        normalizedValue: '4030284910',
        timestamp: '2026-11-25T14:40:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-j4', timestamp: '2026-11-25T14:40:00Z', actor: 'Azure Read + Layout', action: 'extracted', previousValue: '', newValue: '4030284910', source: 'JCA_VAT_Cert_300481927300003.pdf (p.1)' }],
      },
    },
  },
  {
    id: 'cust-c4341',
    code: 'C4341',
    name: 'Al-Rashid Contracting & Logistics Co.',
    arabicName: 'شركة الراشد للمقاولات والخدمات اللوجستية',
    detailsNotes: 'EPC & heavy fleet transport contractor.',
    contact: 'Nasser Al-Dosari',
    telephone: '+966 11 462 7710',
    fax: '+966 11 462 7715',
    email: 'procurement@alrashid-logistics.sa',
    mobile: '+966 54 902 3311',
    vatNo: '310294817200003',
    vatNoAr: '٣١٠٢٩٤٨١٧٢٠٠٠٠٣',
    plotIdentification: '4102',
    citySubdivName: 'Al Olaya',
    countrySubentity: 'Riyadh Province',
    identificationType: 'Commercial registration number',
    identificationNo: '1010498211',
    buildingNo: '7190',
    buildingNoAr: '٧١٩٠',
    streetName: 'Olaya Main Street',
    streetNameAr: 'شارع العليا العام',
    district: 'Al Olaya',
    districtAr: 'العليا',
    city: 'Riyadh',
    cityAr: 'الرياض',
    countryCode: 'SA',
    countryName: 'KSA',
    postalCode: '12214',
    postalCodeAr: '١٢٢١٤',
    additionalNo: '4102',
    additionalNoAr: '٤١٠٢',
    otherCustomerId: '7008412290',
    otherCustomerIdAr: '٧٠٠٨٤١٢٢٩٠',
    neighbourhood: 'Al Olaya',
    neighbourhoodAr: 'العليا',
    identificationNoSecondary: '1010498211',
    identificationNoSecondaryAr: '١٠١٠٤٩٨٢١١',
    creditLimit: 300000,
    openingBalance: 41800,
    openingBalanceType: 'Debit',
    creditDays: 30,
    custGroup: 'EPC Contracting',
    custStatus: 'Active',
    fillPendingRecords: true,
    deliveryToName: 'Al-Rashid Riyadh Yard — Exit 18',
    deliveryDetails: 'Call site supervisor 1 hour prior to dispatch.',
    extraDeliveryLines: [],
    updatedAt: '2026-11-20T09:05:00Z',
    sourceDocument: 'CR_1010498211_AlRashid.pdf (+1)',
    docTypeLabel: 'Multi-Doc',
    extractionStatus: 'Conflict',
    conflictCount: 1,
    hasMissingFields: true,
    pendingRecordsCount: 1,
    pendingAmount: 41800,
    pendingNote: 'Pending CR renewal verification before next credit release',
    provenance: {
      arabicName: {
        fieldKey: 'arabicName',
        documentId: 'doc-cr-rashid',
        documentName: 'CR_1010498211_AlRashid.pdf',
        documentType: 'cr_certificate',
        pageNumber: 1,
        extractionMethod: 'PaddleOCR',
        confidence: 0.97,
        rawText: 'شركة الراشد للمقاولات والخدمات اللوجستية',
        normalizedValue: 'شركة الراشد للمقاولات والخدمات اللوجستية',
        timestamp: '2026-11-20T09:05:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-r1', timestamp: '2026-11-20T09:05:00Z', actor: 'PaddleOCR', action: 'extracted', previousValue: '', newValue: 'شركة الراشد للمقاولات والخدمات اللوجستية', source: 'CR_1010498211_AlRashid.pdf (p.1)' }],
      },
      identificationNo: {
        fieldKey: 'identificationNo',
        documentId: 'doc-cr-rashid',
        documentName: 'CR_1010498211_AlRashid.pdf',
        documentType: 'cr_certificate',
        pageNumber: 1,
        extractionMethod: 'PaddleOCR',
        confidence: 0.99,
        rawText: '1010498211',
        normalizedValue: '1010498211',
        timestamp: '2026-11-20T09:05:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-r2', timestamp: '2026-11-20T09:05:00Z', actor: 'PaddleOCR', action: 'extracted', previousValue: '', newValue: '1010498211', source: 'CR_1010498211_AlRashid.pdf (p.1)' }],
      },
      district: {
        fieldKey: 'district',
        documentId: 'doc-cr-rashid',
        documentName: 'CR_1010498211_AlRashid.pdf',
        documentType: 'cr_certificate',
        pageNumber: 1,
        extractionMethod: 'Hybrid',
        confidence: 0.89,
        rawText: 'Al Olaya vs Al Murabba (VAT Cert p.1)',
        normalizedValue: 'Al Olaya',
        timestamp: '2026-11-20T09:05:00Z',
        status: 'conflict',
        history: [{ id: 'h-r3', timestamp: '2026-11-20T09:05:00Z', actor: 'Hybrid', action: 'extracted', previousValue: '', newValue: 'Al Olaya', source: 'CR_1010498211_AlRashid.pdf (p.1)' }],
      },
    },
  },
  {
    id: 'cust-c4342',
    code: 'C4342',
    name: 'Gulf Petrochemical Supply Ltd.',
    arabicName: 'شركة الخليج للتوريدات البتروكيماوية المحدودة',
    detailsNotes: 'Temporarily inactive pending updated ZATCA certificate.',
    contact: 'Khalid Al-Subaie',
    telephone: '+966 13 361 5500',
    fax: '',
    email: 'finance@gulfpetrosupply.sa',
    mobile: '+966 56 120 4498',
    vatNo: '301928374600003',
    vatNoAr: '٣٠١٩٢٨٣٧٤٦٠٠٠٠٣',
    plotIdentification: '9045',
    citySubdivName: 'Jubail Industrial 1',
    countrySubentity: 'Eastern Province',
    identificationType: 'Commercial registration number',
    identificationNo: '2055019284',
    buildingNo: '2150',
    buildingNoAr: '٢١٥٠',
    streetName: 'Tareq Bin Ziyad Road',
    streetNameAr: 'طريق طارق بن زياد',
    district: 'Al Fanateer',
    districtAr: 'الفناتير',
    city: 'Al Jubail',
    cityAr: 'الجبيل',
    countryCode: 'SA',
    countryName: 'KSA',
    postalCode: '35811',
    postalCodeAr: '٣٥٨١١',
    additionalNo: '9045',
    additionalNoAr: '٩٠٤٥',
    otherCustomerId: '7006291048',
    otherCustomerIdAr: '٧٠٠٦٢٩١٠٤٨',
    neighbourhood: 'Al Fanateer',
    neighbourhoodAr: 'الفناتير',
    identificationNoSecondary: '2055019284',
    identificationNoSecondaryAr: '٢٠٥٥٠١٩٢٨٤',
    creditLimit: 150000,
    openingBalance: 12500,
    openingBalanceType: 'Credit',
    creditDays: 30,
    custGroup: 'Petrochemical Supply',
    custStatus: 'Inactive',
    fillPendingRecords: false,
    deliveryToName: 'Gulf Petrochemical Gate 2, Jubail',
    deliveryDetails: 'Hold shipments until status returns to Active.',
    extraDeliveryLines: [],
    updatedAt: '2026-11-12T16:20:00Z',
    sourceDocument: 'SPL_National_Address_Jubail_35811.png',
    docTypeLabel: 'National Address',
    extractionStatus: 'Extracted',
    conflictCount: 0,
    hasMissingFields: true,
    pendingRecordsCount: 0,
    pendingAmount: 0,
    provenance: {
      buildingNo: {
        fieldKey: 'buildingNo',
        documentId: 'doc-spl-gulf',
        documentName: 'SPL_National_Address_Jubail_35811.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.98,
        rawText: 'Building No: 2150',
        normalizedValue: '2150',
        timestamp: '2026-11-12T16:20:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-g1', timestamp: '2026-11-12T16:20:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: '2150', source: 'SPL_National_Address_Jubail_35811.png (p.1)' }],
      },
      postalCode: {
        fieldKey: 'postalCode',
        documentId: 'doc-spl-gulf',
        documentName: 'SPL_National_Address_Jubail_35811.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.99,
        rawText: '35811',
        normalizedValue: '35811',
        timestamp: '2026-11-12T16:20:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-g2', timestamp: '2026-11-12T16:20:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: '35811', source: 'SPL_National_Address_Jubail_35811.png (p.1)' }],
      },
      neighbourhood: {
        fieldKey: 'neighbourhood',
        documentId: 'doc-spl-gulf',
        documentName: 'SPL_National_Address_Jubail_35811.png',
        documentType: 'national_address',
        pageNumber: 1,
        extractionMethod: 'PyMuPDF Direct',
        confidence: 0.97,
        rawText: 'Al Fanateer',
        normalizedValue: 'Al Fanateer',
        timestamp: '2026-11-12T16:20:00Z',
        status: 'ai_populated',
        history: [{ id: 'h-g3', timestamp: '2026-11-12T16:20:00Z', actor: 'PyMuPDF Direct', action: 'extracted', previousValue: '', newValue: 'Al Fanateer', source: 'SPL_National_Address_Jubail_35811.png (p.1)' }],
      },
    },
  },
];

function resolveEngineForMode(ocrMode: OcrMode, docType: DocumentType): OcrEngineUsed {
  if (ocrMode === 'azure_only') return 'Azure Read + Layout';
  if (ocrMode === 'local_only') return docType === 'cr_certificate' ? 'PaddleOCR' : 'PyMuPDF Direct';
  // hybrid
  if (docType === 'national_address') return 'PyMuPDF Direct';
  if (docType === 'vat_certificate') return 'Hybrid';
  return 'Azure Read + Layout';
}

function makeProvenance(
  fieldKey: keyof CustomerFormData,
  doc: ExtractedDocument,
  pageNumber: number,
  confidence: number,
  rawText: string,
  normalizedValue: string,
  status: 'ai_populated' | 'conflict' = 'ai_populated'
): FieldProvenance {
  const now = new Date().toISOString();
  return {
    fieldKey,
    documentId: doc.id,
    documentName: doc.fileName,
    documentType: doc.documentType,
    pageNumber,
    extractionMethod: doc.engineUsed,
    confidence,
    rawText,
    normalizedValue,
    timestamp: now,
    status,
    history: [
      {
        id: `aud-${fieldKey}-${Date.now()}`,
        timestamp: now,
        actor: doc.engineUsed,
        action: 'extracted',
        previousValue: '',
        newValue: normalizedValue,
        source: `${doc.fileName} (p.${pageNumber})`,
      },
    ],
  };
}

export function buildSampleBatchExtraction(
  scenario: 'al_nasr_bundle' | 'branch_conflict',
  ocrMode: OcrMode
): DocumentExtractionResponse {
  const now = new Date().toISOString();

  if (scenario === 'branch_conflict') {
    const vatDoc: ExtractedDocument = {
      id: 'doc-vat-branch',
      fileName: 'ZATCA_VAT_Cert_AlNasr_MultiBranch.pdf',
      fileSize: 412890,
      mimeType: 'application/pdf',
      pageCount: 2,
      documentType: 'vat_certificate',
      engineUsed: resolveEngineForMode(ocrMode, 'vat_certificate'),
      uploadedAt: now,
      rawText: `الجهة: هيئة الزكاة والضريبة والجمارك (ZATCA)
شهادة تسجيل في ضريبة القيمة المضافة
اسم المكلف: شركة النصر البحري التجارية
Taxpayer Name: Al Nasr Marine Trading Co.
الرقم الضريبي / VAT Registration Number: 311184148500003
الفرع الرئيسي - CR: 2050110106 (Dammam - Al Manar District)
--- Page 2 (Branch List) ---
Branch 01: Al Nasr Marine — Jubail Branch
CR Number: 2055099812 | City: Al Jubail | District: Al Fanateer`,
      blocks: [
        { page: 1, label: 'Taxpayer Identity', text: 'شركة النصر البحري التجارية | Al Nasr Marine Trading Co.', confidence: 0.99 },
        { page: 1, label: 'VAT Number', text: '311184148500003 / ٣١١١٨٤١٤٨٥٠٠٠٠٣', confidence: 0.99 },
        { page: 1, label: 'Main CR & Address', text: 'CR 2050110106 · Al Manar, Dammam 32274', confidence: 0.96 },
        { page: 2, label: 'Branch CR Detected', text: 'Branch CR 2055099812 · Al Nasr Marine Jubail Branch', confidence: 0.95 },
      ],
      identifiers: {
        vatNo: '311184148500003',
        crNo: '2050110106',
        companyNameEn: 'Al Nasr Marine Trading Co.',
        companyNameAr: 'شركة النصر البحري التجارية',
      },
      extractedFields: {
        name: 'Al Nasr Marine Trading Co.',
        arabicName: 'شركة النصر البحري التجارية',
        vatNo: '311184148500003',
        vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
        identificationNo: '2050110106',
        district: 'Al Manar',
        city: 'Dammam',
      },
    };

    const branchCrDoc: ExtractedDocument = {
      id: 'doc-cr-branch',
      fileName: 'CR_Jubail_Branch_2055099812.pdf',
      fileSize: 289104,
      mimeType: 'application/pdf',
      pageCount: 1,
      documentType: 'cr_certificate',
      engineUsed: resolveEngineForMode(ocrMode, 'cr_certificate'),
      uploadedAt: now,
      rawText: `وزارة التجارة - مستخرج السجل التجاري (فرع)
الاسم التجاري: فرع شركة النصر البحري التجارية - الجبيل
رقم السجل التجاري: 2055099812
الرقم الوطني الموحد: 7003522872
المدينة: الجبيل`,
      blocks: [
        { page: 1, label: 'Branch Trade Name (AR)', text: 'فرع شركة النصر البحري التجارية - الجبيل', confidence: 0.97 },
        { page: 1, label: 'Branch CR Number', text: '2055099812', confidence: 0.98 },
        { page: 1, label: 'Unified National Number', text: '7003522872', confidence: 0.99 },
      ],
      identifiers: {
        crNo: '2055099812',
        unifiedNationalNo: '7003522872',
        companyNameAr: 'فرع شركة النصر البحري التجارية - الجبيل',
      },
      extractedFields: {
        arabicName: 'فرع شركة النصر البحري التجارية - الجبيل',
        identificationNo: '2055099812',
        otherCustomerId: '7003522872',
        otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
        city: 'Al Jubail',
        cityAr: 'الجبيل',
      },
    };

    return {
      documents: [vatDoc, branchCrDoc],
      matchResult: {
        status: 'branch_or_mismatch',
        summary:
          'Different Company / Branch CR Detected: Parent CR 2050110106 (Dammam HQ) vs. Branch CR 2055099812 (Jubail Branch on VAT p.2 & CR Certificate). Records are kept separate — choose which entity to populate.',
        detectedEntities: [
          {
            id: 'entity-hq',
            label: 'Head Office — Al Nasr Marine Trading Co. (Dammam)',
            crNo: '2050110106',
            vatNo: '311184148500003',
            unifiedNo: '7003522872',
            docIds: [vatDoc.id],
            extractedFields: {
              name: 'Al Nasr Marine Trading Co.',
              arabicName: 'شركة النصر البحري التجارية',
              vatNo: '311184148500003',
              vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
              identificationType: 'Commercial registration number',
              identificationNo: '2050110106',
              identificationNoSecondary: '2050110106',
              identificationNoSecondaryAr: '٢٠٥٠١١٠١٠٦',
              otherCustomerId: '7003522872',
              otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
              city: 'Dammam',
              cityAr: 'الدمام',
              district: 'Al Manar',
              districtAr: 'المنار',
            },
          },
          {
            id: 'entity-branch',
            label: 'Jubail Branch — فرع شركة النصر البحري التجارية (Jubail)',
            crNo: '2055099812',
            vatNo: '311184148500003',
            unifiedNo: '7003522872',
            docIds: [branchCrDoc.id],
            extractedFields: {
              name: 'Al Nasr Marine Trading Co. — Jubail Branch',
              arabicName: 'فرع شركة النصر البحري التجارية - الجبيل',
              vatNo: '311184148500003',
              vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
              identificationType: 'Commercial registration number',
              identificationNo: '2055099812',
              identificationNoSecondary: '2055099812',
              identificationNoSecondaryAr: '٢٠٥٥٠٩٩٨١٢',
              otherCustomerId: '7003522872',
              otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
              city: 'Al Jubail',
              cityAr: 'الجبيل',
              district: 'Al Fanateer',
              districtAr: 'الفناتير',
            },
          },
        ],
      },
      conflicts: [
        {
          id: 'conf-cr',
          fieldKey: 'identificationNo',
          fieldLabel: 'IdentificationNo (CR Number)',
          options: [
            {
              value: '2050110106',
              documentId: vatDoc.id,
              documentName: vatDoc.fileName,
              documentType: 'vat_certificate',
              pageNumber: 1,
              confidence: 0.98,
            },
            {
              value: '2055099812',
              documentId: branchCrDoc.id,
              documentName: branchCrDoc.fileName,
              documentType: 'cr_certificate',
              pageNumber: 1,
              confidence: 0.98,
            },
          ],
        },
        {
          id: 'conf-city',
          fieldKey: 'city',
          fieldLabel: 'City',
          options: [
            {
              value: 'Dammam',
              documentId: vatDoc.id,
              documentName: vatDoc.fileName,
              documentType: 'vat_certificate',
              pageNumber: 1,
              confidence: 0.96,
            },
            {
              value: 'Al Jubail',
              documentId: branchCrDoc.id,
              documentName: branchCrDoc.fileName,
              documentType: 'cr_certificate',
              pageNumber: 1,
              confidence: 0.97,
            },
          ],
        },
      ],
      missingFields: [
        {
          fieldKey: 'name',
          label: 'Name (English Company Name)',
          reason: 'Arabic-only CR certificate did not contain an English company name for the Jubail branch.',
          severity: 'critical',
        },
        {
          fieldKey: 'postalCode',
          label: 'Postal Code',
          reason: 'National Address certificate not included in this batch.',
          severity: 'recommended',
        },
      ],
      mergedFields: {},
      provenanceMap: {},
    };
  }

  // Default: Al Nasr Marine 3-doc matched bundle
  const vatDoc: ExtractedDocument = {
    id: 'doc-vat-nasr',
    fileName: 'AlNasr_VAT_Certificate_ZATCA.pdf',
    fileSize: 348210,
    mimeType: 'application/pdf',
    pageCount: 2,
    documentType: 'vat_certificate',
    engineUsed: resolveEngineForMode(ocrMode, 'vat_certificate'),
    uploadedAt: now,
    rawText: `هيئة الزكاة والضريبة والجمارك - ZATCA
شهادة تسجيل في ضريبة القيمة المضافة
VAT Registration Certificate
اسم المكلف: شركة النصر البحري التجارية
Taxpayer Name: Al Nasr Marine Trading Co.
رقم التسجيل الضريبي: ٣١١١٨٤١٤٨٥٠٠٠٠٣
VAT Registration Number: 311184148500003
رقم السجل التجاري: 2050110106
العنوان المسجل: حي المنار، الدمام 32274، المملكة العربية السعودية
Registered Address: Al Manar District, Dammam 32274, KSA`,
    blocks: [
      { page: 1, label: 'Taxpayer Name (AR)', text: 'شركة النصر البحري التجارية', confidence: 0.99 },
      { page: 1, label: 'Taxpayer Name (EN)', text: 'Al Nasr Marine Trading Co.', confidence: 0.98 },
      { page: 1, label: 'VAT Number', text: '311184148500003', confidence: 0.99 },
      { page: 1, label: 'Linked CR', text: '2050110106', confidence: 0.97 },
      { page: 1, label: 'VAT Registered District', text: 'Al Manar / حي المنار', confidence: 0.94 },
    ],
    identifiers: {
      vatNo: '311184148500003',
      crNo: '2050110106',
      companyNameEn: 'Al Nasr Marine Trading Co.',
      companyNameAr: 'شركة النصر البحري التجارية',
    },
    extractedFields: {
      name: 'Al Nasr Marine Trading Co.',
      arabicName: 'شركة النصر البحري التجارية',
      vatNo: '311184148500003',
      vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
      identificationNo: '2050110106',
      district: 'Al Manar',
      districtAr: 'المنار',
      city: 'Dammam',
      cityAr: 'الدمام',
      postalCode: '32274',
      postalCodeAr: '٣٢٢٧٤',
    },
  };

  const crDoc: ExtractedDocument = {
    id: 'doc-cr-nasr',
    fileName: 'CR_Certificate_2050110106.pdf',
    fileSize: 512440,
    mimeType: 'application/pdf',
    pageCount: 1,
    documentType: 'cr_certificate',
    engineUsed: resolveEngineForMode(ocrMode, 'cr_certificate'),
    uploadedAt: now,
    rawText: `المملكة العربية السعودية - وزارة التجارة
السجل التجاري (Commercial Registration)
الاسم التجاري: شركة النصر البحري التجارية
رقم السجل التجاري: 2050110106
الرقم الوطني الموحد للمنشأة: 7003522872
المنطقة: المنطقة الشرقية — المدينة: الدمام
البريد الإلكتروني: accounts@alnasrmarine.sa
الهاتف: 0138429100 — الجوال: 0504821190`,
    blocks: [
      { page: 1, label: 'Company Name (AR)', text: 'شركة النصر البحري التجارية', confidence: 0.99 },
      { page: 1, label: 'CR Number', text: '2050110106', confidence: 0.99 },
      { page: 1, label: 'Unified National Number', text: '7003522872', confidence: 0.99 },
      { page: 1, label: 'Province / City', text: 'المنطقة الشرقية / الدمام', confidence: 0.97 },
      { page: 1, label: 'Contact Details', text: 'accounts@alnasrmarine.sa | +966 50 482 1190', confidence: 0.95 },
    ],
    identifiers: {
      crNo: '2050110106',
      unifiedNationalNo: '7003522872',
      companyNameAr: 'شركة النصر البحري التجارية',
    },
    extractedFields: {
      arabicName: 'شركة النصر البحري التجارية',
      identificationType: 'Commercial registration number',
      identificationNo: '2050110106',
      identificationNoSecondary: '2050110106',
      identificationNoSecondaryAr: '٢٠٥٠١١٠١٠٦',
      otherCustomerId: '7003522872',
      otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
      countrySubentity: 'Eastern Province',
      email: 'accounts@alnasrmarine.sa',
      telephone: '+966 13 842 9100',
      mobile: '+966 50 482 1190',
    },
  };

  const nationalAddressDoc: ExtractedDocument = {
    id: 'doc-spl-nasr',
    fileName: 'National_Address_SPL_Dammam.png',
    fileSize: 629180,
    mimeType: 'image/png',
    pageCount: 1,
    documentType: 'national_address',
    engineUsed: resolveEngineForMode(ocrMode, 'national_address'),
    uploadedAt: now,
    rawText: `العنوان الوطني — البريد السعودي (SPL National Address)
رقم المبنى: ٣٤٢١ | Building No: 3421
اسم الشارع: شارع الملك عبدالعزيز | Street Name: King Abdulaziz Street
الحي: الخالدية الجنوبية | District / Neighbourhood: Al Khalidiyah Al Janubiyah
المدينة: الدمام | City: Dammam
الرمز البريدي: ٣٢٢٢١ | Postal Code: 32221
الرقم الفرعي: ٧٨١٤ | Additional No: 7814
السجل التجاري: 2050110106`,
    blocks: [
      { page: 1, label: 'Building & Additional No', text: '3421 / ٣٤٢١ — Additional 7814 / ٧٨١٤', confidence: 0.99 },
      { page: 1, label: 'Street Name (EN/AR)', text: 'King Abdulaziz Street / شارع الملك عبدالعزيز', confidence: 0.98 },
      { page: 1, label: 'District & Neighbourhood', text: 'Al Khalidiyah Al Janubiyah / الخالدية الجنوبية', confidence: 0.98 },
      { page: 1, label: 'City & Postal Code', text: 'Dammam (الدمام) — 32221 (٣٢٢٢١)', confidence: 0.99 },
    ],
    identifiers: {
      crNo: '2050110106',
      companyNameAr: 'شركة النصر البحري التجارية',
    },
    extractedFields: {
      buildingNo: '3421',
      buildingNoAr: '٣٤٢١',
      streetName: 'King Abdulaziz Street',
      streetNameAr: 'شارع الملك عبدالعزيز',
      district: 'Al Khalidiyah Al Janubiyah',
      districtAr: 'الخالدية الجنوبية',
      neighbourhood: 'Al Khalidiyah Al Janubiyah',
      neighbourhoodAr: 'الخالدية الجنوبية',
      citySubdivName: 'Al Khalidiyah Al Janubiyah',
      city: 'Dammam',
      cityAr: 'الدمام',
      postalCode: '32221',
      postalCodeAr: '٣٢٢٢١',
      additionalNo: '7814',
      additionalNoAr: '٧٨١٤',
      plotIdentification: '7814',
      countryCode: 'SA',
      countryName: 'KSA',
    },
  };

  const mergedFields: Partial<CustomerFormData> = {
    name: 'Al Nasr Marine Trading Co.',
    arabicName: 'شركة النصر البحري التجارية',
    vatNo: '311184148500003',
    vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
    identificationType: 'Commercial registration number',
    identificationNo: '2050110106',
    identificationNoSecondary: '2050110106',
    identificationNoSecondaryAr: '٢٠٥٠١١٠١٠٦',
    otherCustomerId: '7003522872',
    otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
    countrySubentity: 'Eastern Province',
    email: 'accounts@alnasrmarine.sa',
    telephone: '+966 13 842 9100',
    mobile: '+966 50 482 1190',
    buildingNo: '3421',
    buildingNoAr: '٣٤٢١',
    streetName: 'King Abdulaziz Street',
    streetNameAr: 'شارع الملك عبدالعزيز',
    district: 'Al Khalidiyah Al Janubiyah',
    districtAr: 'الخالدية الجنوبية',
    neighbourhood: 'Al Khalidiyah Al Janubiyah',
    neighbourhoodAr: 'الخالدية الجنوبية',
    citySubdivName: 'Al Khalidiyah Al Janubiyah',
    city: 'Dammam',
    cityAr: 'الدمام',
    postalCode: '32221',
    postalCodeAr: '٣٢٢٢١',
    additionalNo: '7814',
    additionalNoAr: '٧٨١٤',
    plotIdentification: '7814',
    countryCode: 'SA',
    countryName: 'KSA',
  };

  const provenanceMap: Record<string, FieldProvenance> = {
    name: makeProvenance('name', vatDoc, 1, 0.98, 'Taxpayer Name: Al Nasr Marine Trading Co.', 'Al Nasr Marine Trading Co.'),
    arabicName: makeProvenance('arabicName', vatDoc, 1, 0.99, 'اسم المكلف: شركة النصر البحري التجارية', 'شركة النصر البحري التجارية'),
    vatNo: makeProvenance('vatNo', vatDoc, 1, 0.99, 'VAT Registration Number: 311184148500003', '311184148500003'),
    vatNoAr: makeProvenance('vatNoAr', vatDoc, 1, 0.99, 'رقم التسجيل الضريبي: ٣١١١٨٤١٤٨٥٠٠٠٠٣', '٣١١١٨٤١٤٨٥٠٠٠٠٣'),
    identificationNo: makeProvenance('identificationNo', crDoc, 1, 0.99, 'رقم السجل التجاري: 2050110106', '2050110106'),
    identificationNoSecondary: makeProvenance('identificationNoSecondary', crDoc, 1, 0.99, 'رقم السجل التجاري: 2050110106', '2050110106'),
    identificationNoSecondaryAr: makeProvenance('identificationNoSecondaryAr', crDoc, 1, 0.99, 'رقم السجل التجاري: ٢٠٥٠١١٠١٠٦', '٢٠٥٠١١٠١٠٦'),
    otherCustomerId: makeProvenance('otherCustomerId', crDoc, 1, 0.99, 'الرقم الوطني الموحد للمنشأة: 7003522872', '7003522872'),
    otherCustomerIdAr: makeProvenance('otherCustomerIdAr', crDoc, 1, 0.99, 'الرقم الوطني الموحد: ٧٠٠٣٥٢٢٨٧٢', '٧٠٠٣٥٢٢٨٧٢'),
    countrySubentity: makeProvenance('countrySubentity', crDoc, 1, 0.97, 'المنطقة: المنطقة الشرقية', 'Eastern Province'),
    email: makeProvenance('email', crDoc, 1, 0.95, 'accounts@alnasrmarine.sa', 'accounts@alnasrmarine.sa'),
    telephone: makeProvenance('telephone', crDoc, 1, 0.95, '0138429100', '+966 13 842 9100'),
    mobile: makeProvenance('mobile', crDoc, 1, 0.95, '0504821190', '+966 50 482 1190'),
    buildingNo: makeProvenance('buildingNo', nationalAddressDoc, 1, 0.99, 'Building No: 3421', '3421'),
    buildingNoAr: makeProvenance('buildingNoAr', nationalAddressDoc, 1, 0.99, 'رقم المبنى: ٣٤٢١', '٣٤٢١'),
    streetName: makeProvenance('streetName', nationalAddressDoc, 1, 0.98, 'King Abdulaziz Street', 'King Abdulaziz Street'),
    streetNameAr: makeProvenance('streetNameAr', nationalAddressDoc, 1, 0.98, 'شارع الملك عبدالعزيز', 'شارع الملك عبدالعزيز'),
    district: makeProvenance('district', nationalAddressDoc, 1, 0.98, 'Al Khalidiyah Al Janubiyah', 'Al Khalidiyah Al Janubiyah', 'conflict'),
    districtAr: makeProvenance('districtAr', nationalAddressDoc, 1, 0.98, 'الخالدية الجنوبية', 'الخالدية الجنوبية', 'conflict'),
    neighbourhood: makeProvenance('neighbourhood', nationalAddressDoc, 1, 0.98, 'Al Khalidiyah Al Janubiyah', 'Al Khalidiyah Al Janubiyah'),
    neighbourhoodAr: makeProvenance('neighbourhoodAr', nationalAddressDoc, 1, 0.98, 'الخالدية الجنوبية', 'الخالدية الجنوبية'),
    citySubdivName: makeProvenance('citySubdivName', nationalAddressDoc, 1, 0.98, 'Al Khalidiyah Al Janubiyah', 'Al Khalidiyah Al Janubiyah'),
    city: makeProvenance('city', nationalAddressDoc, 1, 0.99, 'Dammam', 'Dammam'),
    cityAr: makeProvenance('cityAr', nationalAddressDoc, 1, 0.99, 'الدمام', 'الدمام'),
    postalCode: makeProvenance('postalCode', nationalAddressDoc, 1, 0.99, 'Postal Code: 32221', '32221', 'conflict'),
    postalCodeAr: makeProvenance('postalCodeAr', nationalAddressDoc, 1, 0.99, 'الرمز البريدي: ٣٢٢٢١', '٣٢٢٢١', 'conflict'),
    additionalNo: makeProvenance('additionalNo', nationalAddressDoc, 1, 0.99, 'Additional No: 7814', '7814'),
    additionalNoAr: makeProvenance('additionalNoAr', nationalAddressDoc, 1, 0.99, 'الرقم الفرعي: ٧٨١٤', '٧٨١٤'),
    plotIdentification: makeProvenance('plotIdentification', nationalAddressDoc, 1, 0.99, '7814', '7814'),
  };

  const conflicts: ConflictItem[] = [
    {
      id: 'conf-district',
      fieldKey: 'district',
      fieldLabel: 'District / الحي',
      options: [
        {
          value: 'Al Manar',
          documentId: vatDoc.id,
          documentName: vatDoc.fileName,
          documentType: 'vat_certificate',
          pageNumber: 1,
          confidence: 0.94,
        },
        {
          value: 'Al Khalidiyah Al Janubiyah',
          documentId: nationalAddressDoc.id,
          documentName: nationalAddressDoc.fileName,
          documentType: 'national_address',
          pageNumber: 1,
          confidence: 0.98,
        },
      ],
    },
    {
      id: 'conf-postal',
      fieldKey: 'postalCode',
      fieldLabel: 'Postal Code / الرمز البريدي',
      options: [
        {
          value: '32274',
          documentId: vatDoc.id,
          documentName: vatDoc.fileName,
          documentType: 'vat_certificate',
          pageNumber: 1,
          confidence: 0.93,
        },
        {
          value: '32221',
          documentId: nationalAddressDoc.id,
          documentName: nationalAddressDoc.fileName,
          documentType: 'national_address',
          pageNumber: 1,
          confidence: 0.99,
        },
      ],
    },
  ];

  const missingFields: MissingFieldItem[] = [
    {
      fieldKey: 'contact',
      label: 'Contact Person Name',
      reason: 'Not present on statutory VAT, CR, or SPL National Address certificates.',
      severity: 'recommended',
    },
    {
      fieldKey: 'fax',
      label: 'FAX',
      reason: 'Not listed on extracted Saudi Ministry of Commerce CR record.',
      severity: 'recommended',
    },
  ];

  return {
    documents: [vatDoc, crDoc, nationalAddressDoc],
    matchResult: {
      status: 'matched',
      summary:
        'Verified Same Company — Matched via CR 2050110106 & Arabic Name (شركة النصر البحري التجارية). Non-conflicting fields auto-merged into ERP form.',
      matchedBy: 'CR 2050110106 + Arabic Company Name',
    },
    conflicts,
    missingFields,
    mergedFields,
    provenanceMap,
  };
}

/**
 * Generates realistic extraction output in Demo Sandbox Mode for arbitrary user-uploaded files
 * by inspecting filenames cleanly.
 */
export function simulateUploadedFilesExtraction(
  files: File[],
  ocrMode: OcrMode
): DocumentExtractionResponse {
  const now = new Date().toISOString();

  const docs: ExtractedDocument[] = files.map((file, idx) => {
    const lower = file.name.toLowerCase();
    let docType: DocumentType = 'unknown_document';
    if (lower.includes('vat') || lower.includes('zatca') || lower.includes('tax') || lower.includes('ضريب')) {
      docType = 'vat_certificate';
    } else if (lower.includes('cr') || lower.includes('commercial') || lower.includes('سجل')) {
      docType = 'cr_certificate';
    } else if (lower.includes('address') || lower.includes('spl') || lower.includes('national') || lower.includes('عنوان')) {
      docType = 'national_address';
    } else if (lower.includes('license') || lower.includes('momra') || lower.includes('doc')) {
      docType = 'other_document';
    } else if (files.length === 1) {
      docType = 'vat_certificate';
    }

    const engineUsed = resolveEngineForMode(ocrMode, docType);
    const id = `doc-upload-${idx}-${Date.now()}`;

    if (docType === 'vat_certificate') {
      return {
        id,
        fileName: file.name,
        fileSize: file.size || 245000,
        mimeType: file.type || 'application/pdf',
        pageCount: 2,
        documentType: docType,
        engineUsed,
        uploadedAt: now,
        rawText: `ZATCA VAT Certificate (${file.name})
Taxpayer: Al Nasr Marine Trading Co. | شركة النصر البحري التجارية
VAT NO: 311184148500003
CR NO: 2050110106
Registered City: Dammam — District: Al Manar`,
        blocks: [
          { page: 1, label: 'Taxpayer Name', text: 'Al Nasr Marine Trading Co. / شركة النصر البحري التجارية', confidence: 0.98 },
          { page: 1, label: 'VAT Registration No', text: '311184148500003', confidence: 0.99 },
          { page: 1, label: 'CR Reference', text: '2050110106', confidence: 0.97 },
        ],
        identifiers: {
          vatNo: '311184148500003',
          crNo: '2050110106',
          companyNameEn: 'Al Nasr Marine Trading Co.',
          companyNameAr: 'شركة النصر البحري التجارية',
        },
        extractedFields: {
          name: 'Al Nasr Marine Trading Co.',
          arabicName: 'شركة النصر البحري التجارية',
          vatNo: '311184148500003',
          vatNoAr: '٣١١١٨٤١٤٨٥٠٠٠٠٣',
          identificationNo: '2050110106',
          district: 'Al Manar',
          districtAr: 'المنار',
          city: 'Dammam',
          cityAr: 'الدمام',
        },
      };
    }

    if (docType === 'cr_certificate') {
      return {
        id,
        fileName: file.name,
        fileSize: file.size || 318000,
        mimeType: file.type || 'application/pdf',
        pageCount: 1,
        documentType: docType,
        engineUsed,
        uploadedAt: now,
        rawText: `Ministry of Commerce — Commercial Registration (${file.name})
الاسم التجاري: شركة النصر البحري التجارية
رقم السجل التجاري: 2050110106
الرقم الوطني الموحد: 7003522872
المنطقة الشرقية - الدمام`,
        blocks: [
          { page: 1, label: 'Arabic Trade Name', text: 'شركة النصر البحري التجارية', confidence: 0.98 },
          { page: 1, label: 'CR Number', text: '2050110106', confidence: 0.99 },
          { page: 1, label: 'Unified National Number', text: '7003522872', confidence: 0.99 },
        ],
        identifiers: {
          crNo: '2050110106',
          unifiedNationalNo: '7003522872',
          companyNameAr: 'شركة النصر البحري التجارية',
        },
        extractedFields: {
          arabicName: 'شركة النصر البحري التجارية',
          identificationType: 'Commercial registration number',
          identificationNo: '2050110106',
          identificationNoSecondary: '2050110106',
          identificationNoSecondaryAr: '٢٠٥٠١١٠١٠٦',
          otherCustomerId: '7003522872',
          otherCustomerIdAr: '٧٠٠٣٥٢٢٨٧٢',
          countrySubentity: 'Eastern Province',
        },
      };
    }

    if (docType === 'national_address') {
      return {
        id,
        fileName: file.name,
        fileSize: file.size || 410000,
        mimeType: file.type || 'image/png',
        pageCount: 1,
        documentType: docType,
        engineUsed,
        uploadedAt: now,
        rawText: `SPL National Address (${file.name})
Building No: 3421 | ٣٤٢١
Street: King Abdulaziz Street | شارع الملك عبدالعزيز
District: Al Khalidiyah Al Janubiyah | الخالدية الجنوبية
City: Dammam | الدمام
Postal Code: 32221 | ٣٢٢٢١
Additional No: 7814 | ٧٨١٤`,
        blocks: [
          { page: 1, label: 'Short & Building Address', text: '3421 King Abdulaziz St, Al Khalidiyah Al Janubiyah', confidence: 0.98 },
          { page: 1, label: 'Postal & Additional', text: '32221 - 7814', confidence: 0.99 },
        ],
        identifiers: {
          crNo: '2050110106',
        },
        extractedFields: {
          buildingNo: '3421',
          buildingNoAr: '٣٤٢١',
          streetName: 'King Abdulaziz Street',
          streetNameAr: 'شارع الملك عبدالعزيز',
          district: 'Al Khalidiyah Al Janubiyah',
          districtAr: 'الخالدية الجنوبية',
          neighbourhood: 'Al Khalidiyah Al Janubiyah',
          neighbourhoodAr: 'الخالدية الجنوبية',
          citySubdivName: 'Al Khalidiyah Al Janubiyah',
          city: 'Dammam',
          cityAr: 'الدمام',
          postalCode: '32221',
          postalCodeAr: '٣٢٢٢١',
          additionalNo: '7814',
          additionalNoAr: '٧٨١٤',
          plotIdentification: '7814',
          countryCode: 'SA',
          countryName: 'KSA',
        },
      };
    }

    return {
      id,
      fileName: file.name,
      fileSize: file.size || 195000,
      mimeType: file.type || 'application/pdf',
      pageCount: 1,
      documentType: docType,
      engineUsed,
      uploadedAt: now,
      rawText: `Extracted Document Text (${file.name})\nCR: 2050110106\nContact: Tariq Al-Qahtani\nEmail: accounts@alnasrmarine.sa`,
      blocks: [
        { page: 1, label: 'Detected Text Block', text: 'Contact: Tariq Al-Qahtani · accounts@alnasrmarine.sa', confidence: 0.91 },
      ],
      identifiers: {
        crNo: '2050110106',
      },
      extractedFields: {
        contact: 'Tariq Al-Qahtani',
        email: 'accounts@alnasrmarine.sa',
      },
    };
  });

  const mergedFields: Partial<CustomerFormData> = {};
  const provenanceMap: Record<string, FieldProvenance> = {};
  const conflicts: ConflictItem[] = [];

  for (const doc of docs) {
    for (const [key, val] of Object.entries(doc.extractedFields)) {
      const k = key as keyof CustomerFormData;
      if (typeof val === 'string' && val.trim()) {
        const existing = mergedFields[k];
        if (typeof existing === 'string' && existing && existing !== val) {
          const existingProv = provenanceMap[k];
          const existingConflict = conflicts.find((c) => c.fieldKey === k);
          if (existingConflict) {
            existingConflict.options.push({
              value: val,
              documentId: doc.id,
              documentName: doc.fileName,
              documentType: doc.documentType,
              pageNumber: 1,
              confidence: 0.96,
            });
          } else if (existingProv) {
            conflicts.push({
              id: `conf-${k}`,
              fieldKey: k,
              fieldLabel: k,
              options: [
                {
                  value: existing,
                  documentId: existingProv.documentId,
                  documentName: existingProv.documentName,
                  documentType: existingProv.documentType as DocumentType,
                  pageNumber: existingProv.pageNumber,
                  confidence: existingProv.confidence,
                },
                {
                  value: val,
                  documentId: doc.id,
                  documentName: doc.fileName,
                  documentType: doc.documentType,
                  pageNumber: 1,
                  confidence: 0.98,
                },
              ],
            });
            existingProv.status = 'conflict';
          }
          // Prefer National Address for address fields
          if (doc.documentType === 'national_address') {
            (mergedFields as Record<string, unknown>)[k] = val;
          }
        } else {
          (mergedFields as Record<string, unknown>)[k] = val;
          provenanceMap[k] = makeProvenance(k, doc, 1, 0.97, val, val);
        }
      }
    }
  }

  const missingFields: MissingFieldItem[] = [];
  if (!mergedFields.name) {
    missingFields.push({
      fieldKey: 'name',
      label: 'Name (English Company Name)',
      reason: 'English Company Name missing on Arabic-only CR / National Address document.',
      severity: 'critical',
    });
  }
  if (!mergedFields.vatNo) {
    missingFields.push({
      fieldKey: 'vatNo',
      label: 'VAT NO (15-digit ZATCA)',
      reason: 'Upload a ZATCA VAT Certificate or run ZATCA VAT Lookup.',
      severity: 'critical',
    });
  }

  return {
    documents: docs,
    matchResult:
      docs.length > 1
        ? {
            status: 'matched',
            summary: `Verified Same Company — Matched ${docs.length} documents via CR 2050110106. Non-conflicting fields merged into ERP form.`,
            matchedBy: 'CR 2050110106',
          }
        : {
            status: 'single_doc',
            summary: `Single document processed (${docs[0]?.fileName}). Upload additional CR or National Address documents for cross-verification.`,
          },
    conflicts,
    missingFields,
    mergedFields,
    provenanceMap,
  };
}

export function simulateZatcaLookup(vatInput: string): ZatcaLookupResponse {
  const normalized = toWesternDigits(vatInput).replace(/\s+/g, '');

  if (normalized === '311184148500003') {
    return {
      success: true,
      status: 'verified',
      message: 'ZATCA Taxpayer Registry verified: Active VAT Registration.',
      data: {
        vatNo: '311184148500003',
        nameEn: 'Al Nasr Marine Trading Co.',
        nameAr: 'شركة النصر البحري التجارية',
        taxpayerStatus: 'Active / مسجل',
        crNo: '2050110106',
        city: 'Dammam',
      },
    };
  }

  if (normalized === '300481927300003') {
    return {
      success: true,
      status: 'verified',
      message: 'ZATCA Taxpayer Registry verified: Active VAT Registration.',
      data: {
        vatNo: '300481927300003',
        nameEn: 'Johnson Controls Arabia',
        nameAr: 'شركة جونسون كنترولز العربية المحدودة',
        taxpayerStatus: 'Active / مسجل',
        crNo: '4030284910',
        city: 'Jeddah',
      },
    };
  }

  if (normalized.endsWith('9993')) {
    return {
      success: false,
      status: 'captcha_required',
      message:
        'ZATCA portal challenged the automated lookup with a CAPTCHA / WAF verification. Please upload the PDF VAT Certificate directly or retry from the FastAPI backend.',
    };
  }

  if (normalized.endsWith('8883')) {
    return {
      success: true,
      status: 'partial',
      message:
        'ZATCA returned partial registration status (Active) without English trade name. Please verify Name (EN) from CR or VAT certificate.',
      data: {
        vatNo: normalized,
        nameAr: 'شركة التوريدات الصناعية الحديثة',
        taxpayerStatus: 'Active / مسجل',
      },
    };
  }

  return {
    success: true,
    status: 'verified',
    message: `ZATCA registry confirmed active VAT number ${normalized} (${toArabicDigits(normalized)}).`,
    data: {
      vatNo: normalized,
      nameEn: 'Arabian Gulf Industrial Services Co.',
      nameAr: 'شركة خدمات الخليج الصناعية',
      taxpayerStatus: 'Active / مسجل',
      city: 'Riyadh',
    },
  };
}
