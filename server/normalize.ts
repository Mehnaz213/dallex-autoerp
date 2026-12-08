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

export function toArabicDigits(input: string): string {
  if (!input) return '';
  return input.replace(/[0-9]/g, (d) => WESTERN_TO_ARABIC[d] ?? d);
}

export function toWesternDigits(input: string): string {
  if (!input) return '';
  return input.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_TO_WESTERN[d] ?? d);
}

/**
 * Normalizes Arabic Presentation Forms (U+FB50..U+FEFC) to standard Unicode Arabic
 * and collapses extra whitespace.
 */
export function normalizeArabicText(input: string): string {
  if (!input) return '';
  return input
    .normalize('NFKC')
    .replace(/\u200f|\u200e|\ufeff/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateSaudiVat(raw: string): {
  normalized: string;
  arabic: string;
  isValid: boolean;
  error?: string;
} {
  const digits = toWesternDigits(raw).replace(/[^0-9]/g, '');
  if (!digits) {
    return {
      normalized: '',
      arabic: '',
      isValid: false,
      error: 'VAT number is required (15 digits starting and ending with 3).',
    };
  }
  if (digits.length !== 15) {
    return {
      normalized: digits,
      arabic: toArabicDigits(digits),
      isValid: false,
      error: `Saudi VAT number must be exactly 15 digits (received ${digits.length}).`,
    };
  }
  if (!digits.startsWith('3') || !digits.endsWith('3')) {
    return {
      normalized: digits,
      arabic: toArabicDigits(digits),
      isValid: false,
      error: 'Saudi ZATCA VAT number must start with 3 and end with 3.',
    };
  }
  return {
    normalized: digits,
    arabic: toArabicDigits(digits),
    isValid: true,
  };
}

export function validateVatCertificateNumber(raw: string): {
  normalized: string;
  arabic: string;
  isValid: boolean;
  error?: string;
} {
  const digits = toWesternDigits(raw).replace(/[\s\-\/]/g, '').replace(/[^0-9]/g, '');
  if (!digits) {
    return {
      normalized: '',
      arabic: '',
      isValid: false,
      error: 'VAT Certificate Number is required (15 digits starting with 100).',
    };
  }
  if (digits.length !== 15) {
    return {
      normalized: digits,
      arabic: toArabicDigits(digits),
      isValid: false,
      error: `VAT Certificate Number must be exactly 15 digits (received ${digits.length}).`,
    };
  }
  if (!digits.startsWith('100')) {
    return {
      normalized: digits,
      arabic: toArabicDigits(digits),
      isValid: false,
      error: 'ZATCA VAT Certificate Number must start with 100.',
    };
  }
  return {
    normalized: digits,
    arabic: toArabicDigits(digits),
    isValid: true,
  };
}

const ENGLISH_LABEL_NOISE_PATTERNS: RegExp[] = [
  /vat\s*reg(?:is|l)?tr?a?t?i?o?n?\s*num?b?e?[lr]?/i,
  /taxpayer\s*(name|address|details|branches)/i,
  /effective\s*registration\s*date/i,
  /first\s*filing\s*due\s*date/i,
  /certificate\s*(number|no|date)/i,
  /tax\s*period/i,
  /commercial\s*registration\s*(number|certificate)/i,
  /national\s*address\s*(registration|proof)?/i,
  /address\s*holder\s*details/i,
  /building\s*no/i,
  /street\s*name/i,
  /postal\s*code/i,
  /additional\s*no/i,
  /zakat,?\s*tax\s*and\s*customs\s*authority/i,
  /kingdom\s*of\s*saudi\s*arabia/i,
  /^zatca$/i,
  /^spl$/i,
  /^cr\s*\/?\s*license/i,
  /^contact\s*\/?\s*id\s*no/i,
];

const ARABIC_LABEL_NOISE_PATTERNS: RegExp[] = [
  /^اسم\s*المكلف$/,
  /^رقم\s*التسجيل\s*الضريبي$/,
  /^تاريخ\s*نفاذ\s*التسجيل$/,
  /^عنوان\s*المكلف$/,
  /^الفترة\s*الضريبية$/,
  /^تاريخ\s*استحقاق/,
  /^شهادة\s*تسجيل\s*في\s*ضريبة/,
  /^السجل\s*التجاري$/,
  /^العنوان\s*الوطني$/,
  /^إثبات\s*عنوان$/,
  /^بيانات\s*صاحب\s*العنوان$/,
  /^المملكة\s*العربية\s*السعودية$/,
  /^شركة\s+ذات\s+مسؤولية(?:\s+محدودة)?$/,
  /^ذات\s+مسؤولية\s+محدودة$/,
  /^شركة\s+مساهمة(?:\s+مبسطة|\s+مقفلة)?$/,
  /^مؤسسة\s+فردية$/,
  /^نوع\s*الكيان/,
];

export function isFormLabelNoise(value: string | undefined | null): boolean {
  if (!value) return true;
  const cleaned = normalizeArabicText(value).replace(/[:\-–|•]+$/g, '').trim();
  if (!cleaned || cleaned.length < 2) return true;
  if (/^\d+$/.test(toWesternDigits(cleaned))) return true;

  for (const re of ENGLISH_LABEL_NOISE_PATTERNS) {
    if (re.test(cleaned)) return true;
  }
  for (const re of ARABIC_LABEL_NOISE_PATTERNS) {
    if (re.test(cleaned)) return true;
  }
  return false;
}

export function sanitizeCompanyName(value: string | undefined | null): string {
  if (!value) return '';
  let cleaned = normalizeArabicText(value)
    .replace(/^(Taxpayer Name|Company Name|Name|Trade Name|اسم المكلف|الاسم التجاري|الاسم)\s*[:\-–]?\s*/i, '')
    .trim();
  if (isFormLabelNoise(cleaned)) return '';
  return cleaned;
}

const CITY_BI_MAP: Array<{ en: string; ar: string; aliases: string[] }> = [
  { en: 'Dammam', ar: 'الدمام', aliases: ['dammam', 'ad dammam', 'الدمام'] },
  { en: 'Al Khobar', ar: 'الخبر', aliases: ['khobar', 'al khobar', 'al-khobar', 'الخبر'] },
  { en: 'Riyadh', ar: 'الرياض', aliases: ['riyadh', 'ar riyadh', 'الرياض'] },
  { en: 'Jeddah', ar: 'جدة', aliases: ['jeddah', 'jiddah', 'جدة'] },
  { en: 'Al Jubail', ar: 'الجبيل', aliases: ['jubail', 'al jubail', 'الجبيل'] },
  { en: 'Ras Tanura', ar: 'رأس تنورة', aliases: ['ras tanura', 'رأس تنورة', 'راس تنورة'] },
  { en: 'Makkah', ar: 'مكة المكرمة', aliases: ['makkah', 'mecca', 'مكة', 'مكة المكرمة'] },
  { en: 'Madinah', ar: 'المدينة المنورة', aliases: ['madinah', 'medina', 'المدينة', 'المدينة المنورة'] },
  { en: 'Dhahran', ar: 'الظهران', aliases: ['dhahran', 'الظهران'] },
  { en: 'Yanbu', ar: 'ينبع', aliases: ['yanbu', 'ينبع'] },
  { en: 'Hofuf', ar: 'الهفوف', aliases: ['hofuf', 'al ahsa', 'الهفوف', 'الأحساء'] },
];

export function resolveBilingualCity(inputEn?: string, inputAr?: string): {
  cityEn: string;
  cityAr: string;
} {
  const normEn = normalizeArabicText(inputEn || '');
  const normAr = normalizeArabicText(inputAr || '');

  for (const item of CITY_BI_MAP) {
    const enMatch = normEn && item.aliases.some((a) => normEn.toLowerCase() === a);
    const arMatch = normAr && item.aliases.some((a) => normAr === a);
    if (enMatch || arMatch) {
      return {
        cityEn: normEn || item.en,
        cityAr: normAr || item.ar,
      };
    }
  }
  return { cityEn: normEn, cityAr: normAr };
}

const DISTRICT_BI_MAP: Array<{ en: string; ar: string; aliases: string[] }> = [
  {
    en: 'Ash Shati Ash Sharqi',
    ar: 'حي الشاطئ الشرقي',
    aliases: ['ash shati', 'ash shati ash sharqi', 'ash shati ash sharqi dist', 'ash shati ash sharqi dist.', 'al shati', 'حي الشاطئ', 'الشاطئ', 'حي الشاطئ الشرقي', 'الشاطئ الشرقي'],
  },
  {
    en: 'Al Manar',
    ar: 'حي المنار',
    aliases: ['al manar', 'al manar dist', 'حي المنار', 'المنار'],
  },
  {
    en: 'Al Khalidiyah Al Janubiyah',
    ar: 'الخالدية الجنوبية',
    aliases: ['al khalidiyah al janubiyah', 'al khalidiyah', 'الخالدية الجنوبية', 'حي الخالدية الجنوبية'],
  },
  {
    en: 'Al Khobar Ash Shamaliyah',
    ar: 'حي الخبر الشمالية',
    aliases: ['al khobar ash shamaliyah', 'al khobar ash shamaliyah dist', 'al khobar ash shamaliyah dist.', 'حي الخبر الشمالية', 'الخبر الشمالية'],
  },
  {
    en: 'Al Corniche',
    ar: 'حي الكورنيش',
    aliases: ['al corniche', 'al kornish', 'الكورنيش', 'حي الكورنيش'],
  },
  {
    en: 'Al Anoud',
    ar: 'حي العنود',
    aliases: ['al anoud', 'العنود', 'حي العنود'],
  },
];

export function resolveBilingualDistrict(inputEn?: string, inputAr?: string): {
  districtEn: string;
  districtAr: string;
} {
  const normEn = normalizeArabicText(inputEn || '').replace(/^\./, '').trim();
  const normAr = normalizeArabicText(inputAr || '');

  for (const item of DISTRICT_BI_MAP) {
    const enMatch =
      Boolean(normEn) &&
      item.aliases.some((a) => normEn.toLowerCase().replace(/\.$/, '') === a);
    const arMatch = Boolean(normAr) && item.aliases.some((a) => normAr === a);
    if (enMatch || arMatch) {
      return {
        districtEn: enMatch ? normEn : item.en,
        districtAr: arMatch ? normAr : item.ar,
      };
    }
  }
  return { districtEn: normEn, districtAr: normAr };
}
