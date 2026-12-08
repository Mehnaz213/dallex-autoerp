export interface ExtractionFixtureExpectation {
  fileName: string;
  filePath: string;
  expectedCanonical: {
    vat_number?: string;
    tin?: string;
    certificate_number?: string;
    certificate_date?: string;
    effective_registration_date?: string;
    tax_period?: string;
    first_filing_due_date?: string;
    company_name_ar?: string;
    cr_number?: string | null;
    unified_national_number?: string;
    building_no?: string;
    street_en?: string;
    street_ar?: string;
    district_en?: string;
    district_ar?: string;
    city_en?: string;
    city_ar?: string;
    postal_code?: string;
    additional_no?: string;
    expectedBranchCrs?: string[];
  };
}

export const OFFLINE_EXTRACTION_FIXTURES: ExtractionFixtureExpectation[] = [
  {
    fileName: 'VAT_Certificate_6eb81aba.pdf',
    filePath: 'public/assets/aistudio/VAT_Certificate_6eb81aba.pdf',
    expectedCanonical: {
      vat_number: '300440002700003',
      tin: '3004400027',
      certificate_number: '100241110809189',
      certificate_date: '24/08/2017',
      effective_registration_date: '2018/01/01',
      tax_period: 'Quarterly',
      first_filing_due_date: '2018/04/30',
      company_name_ar: 'شركة الأوائل الوطنية للمقاولات',
      cr_number: '2050012782',
      city_en: 'Dammam',
      city_ar: 'الدمام',
      postal_code: '32411',
      expectedBranchCrs: ['2066003074', '2050139157', '2055137221'],
    },
  },
  {
    fileName: 'National_Address_d5090037.PDF',
    filePath: 'public/assets/aistudio/National_Address_d5090037.PDF',
    expectedCanonical: {
      company_name_ar: 'شركة الأوائل الوطنية للمقاولات',
      building_no: '8213',
      street_en: 'Al Amir Muhammed Ibn Fahd Road',
      street_ar: 'طريق الأمير محمد بن فهد',
      district_en: 'Ash Shati Ash Sharqi',
      district_ar: 'حي الشاطئ الشرقي',
      city_en: 'Dammam',
      city_ar: 'الدمام',
      postal_code: '32411',
      additional_no: '3493',
      cr_number: null,
    },
  },
  {
    fileName: 'NPC_CR_1448_With_Attachement_Arabic_eec6ccbd.pdf',
    filePath: 'public/assets/aistudio/NPC_CR_1448_With_Attachement_Arabic_eec6ccbd.pdf',
    expectedCanonical: {
      company_name_ar: 'شركة الأوائل الوطنية للمقاولات',
      cr_number: '2050012782',
    },
  },
  {
    fileName: 'VAT_CERTIFICATE_1_-_PARENT___BRANCH_f56fd3f6.pdf',
    filePath: 'public/assets/aistudio/VAT_CERTIFICATE_1_-_PARENT___BRANCH_f56fd3f6.pdf',
    expectedCanonical: {
      vat_number: '311184148500003',
      tin: '3111841485',
      certificate_number: '100231088956178',
      certificate_date: '21/02/2022',
      effective_registration_date: '2022/01/01',
      tax_period: 'Quarterly',
      first_filing_due_date: '2022/04/30',
      company_name_ar: 'شركة النصر البحري التجارية',
      cr_number: '2050110106',
      city_en: 'Dammam',
      postal_code: '32274',
      expectedBranchCrs: ['2050176362'],
    },
  },
  {
    fileName: 'National_Address_-_02.06.2025_dbf1513f.png',
    filePath: 'public/assets/aistudio/National_Address_-_02.06.2025_dbf1513f.png',
    expectedCanonical: {
      company_name_ar: 'شركة النصر البحري التجارية',
      building_no: '2666',
      additional_no: '7523',
      postal_code: '32226',
      city_en: 'Dammam',
      cr_number: null,
    },
  },
  {
    fileName: 'CR_Arabic_-2050110106_-27-12-2026_888348a2.pdf',
    filePath: 'public/assets/aistudio/CR_Arabic_-2050110106_-27-12-2026_888348a2.pdf',
    expectedCanonical: {
      company_name_ar: 'شركة النصر البحري التجارية',
      cr_number: '2050110106',
      unified_national_number: '7003522872',
    },
  },
  {
    fileName: 'COOLLINK_NATIONAL_ADDRESS_9f1189bb.pdf',
    filePath: 'public/assets/aistudio/COOLLINK_NATIONAL_ADDRESS_9f1189bb.pdf',
    expectedCanonical: {
      company_name_ar: 'صلة التبريد التجارية فرع شركة أمانة العرب القابضة',
      building_no: '6620',
      additional_no: '3003',
      postal_code: '34429',
      city_en: 'Al Khobar',
      cr_number: null,
    },
  },
  {
    fileName: 'CR_KHOBAR__2___1__8e884ad8.pdf',
    filePath: 'public/assets/aistudio/CR_KHOBAR__2___1__8e884ad8.pdf',
    expectedCanonical: {
      company_name_ar: 'صلة التبريد التجارية فرع شركة أمانة العرب القابضة',
      cr_number: '2051039249',
      unified_national_number: '7014668318',
      city_en: 'Al Khobar',
      district_ar: 'الشمالية',
      street_ar: 'شارع الملك فهد 3',
    },
  },
  {
    fileName: 'STARS_NATIONAL_ADDRESS_3c7a076a.pdf',
    filePath: 'public/assets/aistudio/STARS_NATIONAL_ADDRESS_3c7a076a.pdf',
    expectedCanonical: {
      company_name_ar: 'شركة نجوم الخدمة التجارية',
      building_no: '3277',
      additional_no: '7077',
      postal_code: '32415',
      city_en: 'Dammam',
      cr_number: null,
    },
  },
  {
    fileName: 'Cr_Stars-service_-_23-12-2026_b4f886fe.pdf',
    filePath: 'public/assets/aistudio/Cr_Stars-service_-_23-12-2026_b4f886fe.pdf',
    expectedCanonical: {
      company_name_ar: 'شركة نجوم الخدمة التجارية',
      unified_national_number: '7006786045',
    },
  },
];
