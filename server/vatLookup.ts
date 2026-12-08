import { findCustomerByCertificateNumber, findCustomerByVat, findCustomerByCr, findDuplicateByIdentifiers } from './db.ts';
import { toArabicDigits, toWesternDigits } from './normalize.ts';
import type { ZatcaLookupResponse } from './types.ts';
import { launchVisibleBrowserZatcaLookup } from './vatBrowser.ts';

const ZATCA_PORTAL_URL = 'https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx';

function buildCaptchaFallbackResponse(inputNumber: string, isDuplicate?: { code: string; name: string }): ZatcaLookupResponse {
  return {
    success: false,
    status: 'captcha_required',
    manual_verification: true,
    portal_url: ZATCA_PORTAL_URL,
    vat_no: inputNumber,
    message:
      isDuplicate 
        ? `⚠ Repeated — Matches existing record ${isDuplicate.code} (${isDuplicate.name}). ZATCA Taxpayer Lookup requires selecting the correct category, accepting terms, and solving a live CAPTCHA. Verify manually on the ZATCA Portal or continue with Manual Entry.`
        : 'ZATCA Taxpayer Lookup requires selecting the correct category, accepting terms, and solving a live CAPTCHA. Verify manually on the ZATCA Portal or continue with Manual Entry.',
    fallback_options: [
      {
        id: 'zatca_portal',
        label: 'Open ZATCA Portal',
        url: ZATCA_PORTAL_URL,
      },
      {
        id: 'manual_entry',
        label: 'Manual Entry',
      },
    ],
  };
}

export async function lookupVatOnZatca(
  normalizedNumber: string,
  category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number',
  options: { skipLocalCache?: boolean; useBrowser?: boolean } = {}
): Promise<{ statusCode: number; payload: ZatcaLookupResponse }> {
  // 0. Normalize and validate input format based on category
  const western = toWesternDigits(normalizedNumber);
  const digits = western.replace(/[^0-9]/g, '');
  
  if (!digits) {
    return {
      statusCode: 400,
      payload: {
        success: false,
        status: 'invalid',
        message: 'Number is required.',
      },
    };
  }

  if (category === 'VAT Account Number') {
    if (digits.length !== 15 || !digits.startsWith('3') || !digits.endsWith('3')) {
      return {
        statusCode: 400,
        payload: {
          success: false,
          status: 'invalid',
          message: `Invalid VAT Account Number format. Expected 15 digits starting and ending with 3 (received ${digits.length} digits).`,
        },
      };
    }
  } else if (category === 'VAT Certificate Number') {
    if (digits.length !== 15 || !digits.startsWith('100')) {
      return {
        statusCode: 400,
        payload: {
          success: false,
          status: 'invalid',
          message: `Invalid VAT Certificate Number format. Expected 15 digits starting with 100 (received ${digits.length} digits).`,
        },
      };
    }
  } else if (category === 'CR / National Number') {
    if (digits.length !== 10) {
      return {
        statusCode: 400,
        payload: {
          success: false,
          status: 'invalid',
          message: `Invalid CR/National Number format. Expected 10 digits (received ${digits.length} digits).`,
        },
      };
    }
  }

  // Use normalized western digits for all subsequent operations
  const normalizedInput = digits;

  // 1. Check for duplicate in repository FIRST (before local cache search)
  let duplicateRecord = null;
  
  if (category === 'VAT Certificate Number') {
    duplicateRecord = findDuplicateByIdentifiers(undefined, normalizedInput, undefined, undefined);
  } else if (category === 'VAT Account Number') {
    duplicateRecord = findDuplicateByIdentifiers(normalizedInput, undefined, undefined, undefined);
  } else if (category === 'CR / National Number') {
    // CR numbers can be either identificationNo or otherCustomerId
    const existing = findCustomerByCr(normalizedInput);
    if (existing) {
      duplicateRecord = existing;
    }
  }

  // 2. Check saved local records in data/customers.json first
  if (!options.skipLocalCache) {
    let existing = null;
    
    if (category === 'VAT Certificate Number') {
      existing = findCustomerByCertificateNumber(normalizedInput);
    } else if (category === 'VAT Account Number') {
      existing = findCustomerByVat(normalizedInput);
    } else if (category === 'CR / National Number') {
      existing = findCustomerByCr(normalizedInput);
    }
    
    if (existing) {
      const isDuplicateMessage = duplicateRecord 
        ? `⚠ Repeated — Matches existing record ${duplicateRecord.code}. `
        : '';
      
      return {
        statusCode: 200,
        payload: {
          success: true,
          status: existing.name ? 'verified' : 'partial',
          vat_no: normalizedInput,
          portal_url: ZATCA_PORTAL_URL,
          message: existing.name
            ? `${isDuplicateMessage}Matched saved local record (${existing.code}) by ${category.toLowerCase()}.`
            : `${isDuplicateMessage}Matched saved ${category.toLowerCase()} ${normalizedInput} (${existing.code}); English company name can be completed on Review.`,
          data: {
            vatNo: existing.vatNo || undefined,
            vat_number: existing.vatNo || undefined,
            certificateNo: existing.vatMetadata?.certificateNumber || (category === 'VAT Certificate Number' ? normalizedInput : undefined),
            certificate_number: existing.vatMetadata?.certificateNumber || (category === 'VAT Certificate Number' ? normalizedInput : undefined),
            nameEn: existing.name || undefined,
            company_name_en: existing.name || undefined,
            nameAr: existing.arabicName || undefined,
            company_name_ar: existing.arabicName || undefined,
            taxpayerStatus: `Registered (${category}: ${toArabicDigits(normalizedInput)})`,
            crNo: existing.identificationNo || undefined,
            cr_number: existing.identificationNo || undefined,
            city: existing.city || existing.cityAr || undefined,
          },
        },
      };
    }
  }

  // 3. Browser-based lookup if requested
  if (options.useBrowser) {
    try {
      const browserResult = await launchVisibleBrowserZatcaLookup(normalizedInput, category);

      if (browserResult.success && browserResult.data) {
        const isDuplicateMessage = duplicateRecord 
          ? `⚠ Repeated — Matches existing record ${duplicateRecord.code}. `
          : '';
        
        return {
          statusCode: 200,
          payload: {
            success: true,
            status: 'verified',
            vat_no: normalizedInput,
            portal_url: ZATCA_PORTAL_URL,
            message:
              isDuplicateMessage + (browserResult.message ||
              'Successfully retrieved taxpayer information from ZATCA portal.'),
            data: {
              certificateNo: category === 'VAT Certificate Number' ? normalizedInput : undefined,
              certificate_number: category === 'VAT Certificate Number' ? normalizedInput : undefined,
              vatNo: browserResult.data.vatNo,
              vat_number: browserResult.data.vatNo,
              tin: browserResult.data.tin,
              nameEn: browserResult.data.nameEn,
              company_name_en: browserResult.data.nameEn,
              nameAr: browserResult.data.nameAr,
              company_name_ar: browserResult.data.nameAr,
              taxpayerStatus: browserResult.data.taxpayerStatus,
              registeredWithVat: browserResult.data.registeredWithVat,
              searchType: browserResult.data.searchType,
            },
          },
        };
      }

      // Browser lookup failed or timed out
      const isDuplicateInfo = duplicateRecord ? { code: duplicateRecord.code, name: duplicateRecord.name || duplicateRecord.arabicName || duplicateRecord.code } : undefined;
      
      return {
        statusCode: 200,
        payload: {
          success: false,
          status: 'captcha_required',
          manual_verification: true,
          portal_url: ZATCA_PORTAL_URL,
          vat_no: normalizedInput,
          message:
            (isDuplicateInfo ? `⚠ Repeated — Matches existing record ${isDuplicateInfo.code}. ` : '') +
            (browserResult.message ||
            'Browser lookup did not complete. Please retry, verify manually on the ZATCA Portal, or use Manual Entry.'),
          fallback_options: [
            {
              id: 'zatca_portal',
              label: 'Open ZATCA Portal',
              url: ZATCA_PORTAL_URL,
            },
            {
              id: 'manual_entry',
              label: 'Manual Entry',
            },
          ],
        },
      };
    } catch (error) {
      console.error('Browser lookup error:', error);
      const isDuplicateInfo = duplicateRecord ? { code: duplicateRecord.code, name: duplicateRecord.name || duplicateRecord.arabicName || duplicateRecord.code } : undefined;
      return {
        statusCode: 200,
        payload: buildCaptchaFallbackResponse(normalizedInput, isDuplicateInfo),
      };
    }
  }

  // 4. Default offline CAPTCHA fallback response
  const isDuplicateInfo = duplicateRecord ? { code: duplicateRecord.code, name: duplicateRecord.name || duplicateRecord.arabicName || duplicateRecord.code } : undefined;
  return {
    statusCode: 200,
    payload: buildCaptchaFallbackResponse(normalizedInput, isDuplicateInfo),
  };
}
