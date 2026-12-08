import { CustomerFormData, CustomerRecord } from '../types/erp';

const WESTERN_TO_ARABIC: Record<string, string> = {
  '0': '٠',
  '1': '١',
  '2': '٢',
  '3': '٣',
  '4': '٤',
  '5': '٥',
  '6': '٦',
  '7': '٧',
  '8': '٨',
  '9': '٩',
};

const ARABIC_TO_WESTERN: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  // Extended Arabic-Indic (Persian/Urdu) just in case OCR yields them
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

/**
 * Converts Western ASCII digits (0-9) into Arabic-Indic digits (٠-٩).
 */
export function toArabicDigits(input: string): string {
  if (!input) return '';
  return input.replace(/[0-9]/g, (digit) => WESTERN_TO_ARABIC[digit] ?? digit);
}

/**
 * Converts Arabic-Indic digits (٠-٩) into Western ASCII digits (0-9).
 */
export function toWesternDigits(input: string): string {
  if (!input) return '';
  return input.replace(/[٠-٩۰-۹]/g, (digit) => ARABIC_TO_WESTERN[digit] ?? digit);
}

/**
 * Normalizes and validates a Saudi ZATCA 15-digit VAT Registration Number.
 * Rule: 15 numeric digits, starts with '3' and ends with '3'.
 */
export function normalizeVatNumber(input: string): {
  normalized: string;
  arabic: string;
  isValid: boolean;
  error?: string;
} {
  const cleaned = toWesternDigits(input).replace(/[\s\-_.]/g, '');
  const digitsOnly = cleaned.replace(/[^0-9]/g, '');
  const arabic = toArabicDigits(digitsOnly);

  if (!digitsOnly) {
    return {
      normalized: '',
      arabic: '',
      isValid: false,
      error: 'Enter a 15-digit Saudi VAT number.',
    };
  }

  if (digitsOnly.length !== 15) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: false,
      error: `VAT number must be 15 digits (currently ${digitsOnly.length}).`,
    };
  }

  if (!digitsOnly.startsWith('3') || !digitsOnly.endsWith('3')) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: false,
      error: 'Saudi ZATCA VAT numbers must start with 3 and end with 3.',
    };
  }

  return {
    normalized: digitsOnly,
    arabic,
    isValid: true,
  };
}

/**
 * Normalizes and validates a Saudi ZATCA 15-digit VAT Certificate Number.
 * Rule: 15 numeric digits, starts with '100' (e.g., 100241110809189).
 */
export function normalizeCertificateNumber(input: string): {
  normalized: string;
  arabic: string;
  isValid: boolean;
  error?: string;
} {
  const cleaned = toWesternDigits(input).replace(/[\s\-_.\/]/g, '');
  const digitsOnly = cleaned.replace(/[^0-9]/g, '');
  const arabic = toArabicDigits(digitsOnly);

  if (!digitsOnly) {
    return {
      normalized: '',
      arabic: '',
      isValid: false,
      error: 'Enter a 15-digit VAT Certificate Number.',
    };
  }

  if (digitsOnly.length !== 15) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: false,
      error: `VAT Certificate Number must be 15 digits (currently ${digitsOnly.length}).`,
    };
  }

  if (!digitsOnly.startsWith('100')) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: false,
      error: 'ZATCA VAT Certificate Numbers must start with 100.',
    };
  }

  return {
    normalized: digitsOnly,
    arabic,
    isValid: true,
  };
}

/**
 * Auto-detect ZATCA number type (VAT Account Number, VAT Certificate Number, or CR/National Number)
 */
export function detectZatcaNumberType(input: string): {
  normalized: string;
  arabic: string;
  isValid: boolean;
  category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number' | null;
  error?: string;
} {
  const cleaned = toWesternDigits(input).replace(/[\s\-_.\/]/g, '');
  const digitsOnly = cleaned.replace(/[^0-9]/g, '');
  const arabic = toArabicDigits(digitsOnly);

  if (!digitsOnly) {
    return {
      normalized: '',
      arabic: '',
      isValid: false,
      category: null,
      error: 'Enter a VAT Account Number (3...3), VAT Certificate Number (100...), or CR/National Number (10 digits).',
    };
  }

  // VAT Account Number: 15 digits starting with 3 and ending with 3
  if (digitsOnly.length === 15 && digitsOnly.startsWith('3') && digitsOnly.endsWith('3')) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: true,
      category: 'VAT Account Number',
    };
  }

  // VAT Certificate Number: 15 digits starting with 100
  if (digitsOnly.length === 15 && digitsOnly.startsWith('100')) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: true,
      category: 'VAT Certificate Number',
    };
  }

  // CR / National Number: 10 digits
  if (digitsOnly.length === 10) {
    return {
      normalized: digitsOnly,
      arabic,
      isValid: true,
      category: 'CR / National Number',
    };
  }

  // Invalid format
  return {
    normalized: digitsOnly,
    arabic,
    isValid: false,
    category: null,
    error: `Invalid format (${digitsOnly.length} digits). Expected: 15-digit VAT (3...3 or 100...) or 10-digit CR/National Number.`,
  };
}

/**
 * Validates Saudi Unified National Number (700xxxxxxx - 10 digits starting with 7).
 */
export function isValidUnifiedNationalNo(input: string): boolean {
  const normalized = toWesternDigits(input).replace(/\s+/g, '');
  return /^7\d{9}$/.test(normalized);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function generateNextCustomerCode(existing: CustomerRecord[]): string {
  let maxNum = 4343;
  for (const row of existing) {
    const match = /^C(\d+)$/i.exec(row.code.trim());
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `C${maxNum + 1}`;
}

export function createEmptyCustomerForm(code = 'C4344'): CustomerFormData {
  return {
    code,
    name: '',
    arabicName: '',
    detailsNotes: '',
    contact: '',
    telephone: '',
    fax: '',
    email: '',
    mobile: '',
    vatNo: '',
    vatNoAr: '',
    plotIdentification: '',
    citySubdivName: '',
    countrySubentity: '',
    identificationType: 'Commercial registration number',
    identificationNo: '',
    buildingNo: '',
    buildingNoAr: '',
    streetName: '',
    streetNameAr: '',
    district: '',
    districtAr: '',
    city: '',
    cityAr: '',
    countryCode: 'SA',
    countryName: 'KSA',
    postalCode: '',
    postalCodeAr: '',
    additionalNo: '',
    additionalNoAr: '',
    otherCustomerId: '',
    otherCustomerIdAr: '',
    neighbourhood: '',
    neighbourhoodAr: '',
    identificationNoSecondary: '',
    identificationNoSecondaryAr: '',
    creditLimit: 0,
    openingBalance: 0,
    openingBalanceType: 'Debit',
    creditDays: 0,
    custGroup: 'Corporate Trade',
    custStatus: 'Active',
    fillPendingRecords: false,
    deliveryToName: '',
    deliveryDetails: '',
    extraDeliveryLines: [],
  };
}
