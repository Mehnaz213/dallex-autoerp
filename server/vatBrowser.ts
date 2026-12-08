import { chromium, type Browser, type Page } from 'playwright';
import { toArabicDigits, toWesternDigits } from './normalize.ts';

const ZATCA_PORTAL_URL = 'https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx';
const BROWSER_TIMEOUT = 90000; // 90 seconds for user to solve CAPTCHA

interface BrowserLookupResult {
  success: boolean;
  status: 'found' | 'not_found' | 'captcha_timeout' | 'error' | 'cancelled';
  inputNumber: string;
  inputCategory: string;
  data?: {
    inputNumber: string;
    inputCategory: string;
    vatNo?: string;
    tin?: string;
    nameEn?: string;
    nameAr?: string;
    taxpayerStatus?: string;
    registeredWithVat?: string;
    searchType?: string;
  };
  message?: string;
  rawHtml?: string;
}

let activeBrowser: Browser | null = null;

export async function launchVisibleBrowserZatcaLookup(
  normalizedNumber: string,
  category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number'
): Promise<BrowserLookupResult> {
  try {
    // Launch visible browser (headless: false)
    console.log(`\n━━━ ZATCA Taxpayer Lookup Browser Opening ━━━`);
    console.log(`Number: ${normalizedNumber} (${toArabicDigits(normalizedNumber)})`);
    console.log(`Category: ${category}`);
    
    const browser = await chromium.launch({
      headless: false,
      timeout: 10000,
    });
    activeBrowser = browser;

    const context = await browser.newContext({
      locale: 'en-US',
      viewport: { width: 1280, height: 900 },
    });

    const page = await context.newPage();

    // Navigate to ZATCA portal
    console.log(`\nNavigating to ZATCA Taxpayer Lookup portal...`);
    await page.goto(ZATCA_PORTAL_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000); // Wait for page to fully load

    console.log(`Filling lookup form for single-entity verification...`);

    // CRITICAL: Ensure "For multiple entities verification" is NOT selected
    // The ZATCA portal defaults to single-entity mode. We must NEVER click the multiple entities option.
    try {
      // Wait for page to load completely
      await page.waitForTimeout(2000);
      
      // Look for "For multiple entities verification" checkbox/radio
      const multiEntitySelectors = [
        'input[type="checkbox"]',
        'input[type="radio"]'
      ];
      
      for (const selector of multiEntitySelectors) {
        const elements = await page.locator(selector).all();
        for (const el of elements) {
          const id = await el.getAttribute('id');
          const value = await el.getAttribute('value');
          const name = await el.getAttribute('name');
          
          // Get associated label text
          let labelText = '';
          if (id) {
            try {
              const label = await page.locator(`label[for="${id}"]`).first();
              labelText = (await label.textContent()) || '';
            } catch {
              // Label might not exist
            }
          }
          
          // Check if this element relates to multiple entities verification
          const isMultiEntityOption = 
            labelText?.toLowerCase().includes('multiple') ||
            labelText?.includes('متعددة') ||
            value?.toLowerCase().includes('multiple') ||
            name?.toLowerCase().includes('multiple');
          
          if (isMultiEntityOption) {
            const isChecked = await el.isChecked().catch(() => false);
            
            if (isChecked) {
              // UNCHECK it by clicking (toggle off)
              console.log(`  ⚠ "For multiple entities" was checked, unchecking it...`);
              await el.click();
              await page.waitForTimeout(500);
            } else {
              // Good - it's NOT checked, leave it alone
              console.log(`  ✓ "For multiple entities" is NOT checked (correct)`);
            }
            
            // Break after finding the multiple entities option
            break;
          }
        }
      }
      
      console.log(`  ✓ Ensured single-entity verification mode`);
    } catch (multiCheckError) {
      console.log(`  ⚠ Could not verify multiple entities checkbox status:`, multiCheckError);
    }

    // Step 1: Select the detected category in * Type dropdown
    console.log(`\nSelecting "${category}" in * Type dropdown...`);
    try {
      // Wait for page to settle after potential mode change
      await page.waitForTimeout(2000);
      
      let typeSelected = false;
      
      // Strategy 1: Look for <select> element with options
      try {
        const selectElements = await page.locator('select').all();
        for (const selectEl of selectElements) {
          if (await selectEl.isVisible({ timeout: 500 })) {
            // Get all options
            const options = await selectEl.locator('option').allTextContents();
            console.log(`  Found select with options:`, options);
            
            // Find exact match for category
            let targetIndex = -1;
            for (let i = 0; i < options.length; i++) {
              const opt = options[i].trim();
              // Match category exactly or with common variations
              if (
                opt === category ||
                (category === 'VAT Account Number' && opt.includes('VAT') && opt.includes('Account')) ||
                (category === 'VAT Certificate Number' && opt.includes('Certificate')) ||
                (category === 'CR / National Number' && (opt.includes('CR') || opt.includes('National')))
              ) {
                targetIndex = i;
                break;
              }
            }
            
            if (targetIndex >= 0) {
              // Scroll into view
              await selectEl.scrollIntoViewIfNeeded();
              await page.waitForTimeout(300);
              
              // Select by index
              await selectEl.selectOption({ index: targetIndex });
              console.log(`  ✓ Selected option ${targetIndex}: "${options[targetIndex]}"`);
              
              // Trigger change event
              await selectEl.dispatchEvent('change');
              await page.waitForTimeout(500);
              
              // Verify selection
              const selectedValue = await selectEl.inputValue();
              console.log(`  ✓ Selected value: ${selectedValue}`);
              typeSelected = true;
              break;
            }
          }
        }
      } catch (selectError) {
        console.log(`  ⚠ Select strategy failed:`, selectError);
      }
      
      if (!typeSelected) {
        console.log(`  ⚠ Could not select Type field, continuing with form default`);
      }
    } catch (typeError) {
      console.log(`  ⚠ Error selecting Type:`, typeError);
    }

    // Step 2: Fill the Number field
    try {
      const numberSelectors = [
        'input[id*="number" i]:not([type="checkbox"]):not([type="radio"])',
        'input[name*="number" i]:not([type="checkbox"]):not([type="radio"])',
        'input[placeholder*="number" i]',
        'input[type="text"]'
      ];

      let numberFilled = false;
      for (const selector of numberSelectors) {
        try {
          const numberField = page.locator(selector).first();
          if (await numberField.isVisible({ timeout: 2000 })) {
            await numberField.clear();
            await numberField.fill(normalizedNumber);
            console.log(`  ✓ Filled Number: ${normalizedNumber}`);
            numberFilled = true;
            await page.waitForTimeout(500);
            break;
          }
        } catch {
          continue;
        }
      }

      if (!numberFilled) {
        console.log(`  ⚠ Could not fill Number field`);
      }
    } catch (numberError) {
      console.log(`  ⚠ Error filling Number field:`, numberError);
    }

    // Step 3: Check "I confirm reading terms and conditions"
    try {
      const termsSelectors = [
        'input[type="checkbox"][id*="term" i]',
        'input[type="checkbox"][id*="condition" i]',
        'input[type="checkbox"][name*="confirm" i]',
        'input[type="checkbox"]'
      ];

      for (const selector of termsSelectors) {
        try {
          const termsCheckbox = page.locator(selector).first();
          if (await termsCheckbox.isVisible({ timeout: 2000 })) {
            const isChecked = await termsCheckbox.isChecked();
            if (!isChecked) {
              await termsCheckbox.click();
              console.log(`  ✓ Checked terms and conditions`);
            }
            await page.waitForTimeout(500);
            break;
          }
        } catch {
          continue;
        }
      }
    } catch (termsError) {
      console.log(`  ⚠ Could not find terms checkbox, continuing...`);
    }

    // Step 4: Click Send button
    try {
      const sendSelectors = [
        'button:has-text("Send")',
        'button:has-text("Search")',
        'button:has-text("ارسال")',
        'button:has-text("بحث")',
        'input[type="submit"]',
        'button[type="submit"]'
      ];

      let sendClicked = false;
      for (const selector of sendSelectors) {
        try {
          const sendButton = page.locator(selector).first();
          if (await sendButton.isVisible({ timeout: 2000 })) {
            await sendButton.click();
            console.log(`  ✓ Clicked Send button`);
            sendClicked = true;
            await page.waitForTimeout(2000);
            break;
          }
        } catch {
          continue;
        }
      }

      if (!sendClicked) {
        console.log(`  ⚠ Could not click Send button`);
      }
    } catch (sendError) {
      console.log(`  ⚠ Error clicking Send:`, sendError);
    }

    // Step 5: Wait for Search Result table or ZATCA error message
    console.log(`\nWaiting for Search Result table or response (up to 90 seconds)...`);
    console.log(`If a CAPTCHA appears, please solve it in the browser window.\n`);

    const startTime = Date.now();
    let resultFound = false;
    let resultData: BrowserLookupResult['data'] | undefined;
    let zatcaErrorMessage: string | undefined;

    while (Date.now() - startTime < BROWSER_TIMEOUT && !resultFound && !zatcaErrorMessage) {
      await page.waitForTimeout(2000);

      const pageContent = await page.content();
      const lowerContent = pageContent.toLowerCase();

      // Check for ZATCA error/validation/unavailable messages first
      // Look for error indicators, alert boxes, validation messages
      try {
        // Try to find error/alert/validation message containers
        const errorSelectors = [
          '.alert',
          '.error',
          '.validation-summary',
          '.message',
          '[role="alert"]',
          '.ms-error',
          '.notification',
          'div[class*="error" i]',
          'div[class*="alert" i]',
          'div[class*="message" i]'
        ];

        for (const selector of errorSelectors) {
          try {
            const errorElement = page.locator(selector).first();
            if (await errorElement.isVisible({ timeout: 500 })) {
              const errorText = await errorElement.textContent();
              if (errorText && errorText.trim().length > 0 && errorText.trim().length < 500) {
                // Filter out generic loading/processing messages
                const lowerError = errorText.toLowerCase();
                if (
                  !lowerError.includes('loading') &&
                  !lowerError.includes('please wait') &&
                  !lowerError.includes('processing') &&
                  (lowerError.includes('not found') ||
                   lowerError.includes('no record') ||
                   lowerError.includes('invalid') ||
                   lowerError.includes('unavailable') ||
                   lowerError.includes('not exist') ||
                   lowerError.includes('لا توجد') ||
                   lowerError.includes('غير موجود') ||
                   lowerError.includes('غير متاح'))
                ) {
                  zatcaErrorMessage = errorText.trim();
                  console.log(`  ⚠ ZATCA error message detected: ${zatcaErrorMessage}`);
                  break;
                }
              }
            }
          } catch {
            continue;
          }
        }
      } catch (errorCheckError) {
        // Continue to result checking
      }

      // If error message found, exit loop
      if (zatcaErrorMessage) {
        break;
      }

      // Check if explicit "not found" text in page content
      if (
        lowerContent.includes('no records found') ||
        lowerContent.includes('no results') ||
        lowerContent.includes('certificate number does not exist') ||
        lowerContent.includes('not found in the system') ||
        lowerContent.includes('لا توجد نتائج') ||
        lowerContent.includes('الشهادة غير موجودة')
      ) {
        // Try to extract the exact message
        try {
          const bodyText = await page.locator('body').textContent();
          const lines = bodyText?.split('\n').map(l => l.trim()).filter(l => l.length > 10 && l.length < 200) || [];
          for (const line of lines) {
            const lowerLine = line.toLowerCase();
            if (
              lowerLine.includes('not found') ||
              lowerLine.includes('no record') ||
              lowerLine.includes('does not exist') ||
              lowerLine.includes('لا توجد') ||
              lowerLine.includes('غير موجود')
            ) {
              zatcaErrorMessage = line;
              break;
            }
          }
        } catch {
          // Fallback to generic message
        }

        if (!zatcaErrorMessage) {
          zatcaErrorMessage = 'No matching VAT certificate record found on ZATCA portal.';
        }
        console.log(`  ⚠ Certificate not found: ${zatcaErrorMessage}`);
        break;
      }

      // Look for Search Result table (successful lookup)
      if (
        lowerContent.includes('search result') ||
        lowerContent.includes('نتيجة البحث') ||
        (lowerContent.includes('result') && lowerContent.includes('status'))
      ) {
        try {
          console.log(`Search Result table detected! Extracting data...`);

          // Extract data from Search Result table
          const extractedData: Record<string, string> = {};

          // Try to extract from table structure
          const tables = page.locator('table');
          const tableCount = await tables.count();

          for (let i = 0; i < tableCount; i++) {
            const table = tables.nth(i);
            const rows = table.locator('tr');
            const rowCount = await rows.count();

            for (let r = 0; r < rowCount; r++) {
              const row = rows.nth(r);
              const cells = row.locator('td, th');
              const cellCount = await cells.count();

              if (cellCount >= 2) {
                const label = (await cells.nth(0).textContent())?.trim() || '';
                const value = (await cells.nth(1).textContent())?.trim() || '';

                if (label && value) {
                  extractedData[label.toLowerCase()] = value;
                }
              }
            }
          }

          // Extract specific fields from Search Result table columns
          const searchType = extractedData['search type'] || extractedData['type'] || '';
          const number = extractedData['number'] || extractedData['رقم'] || normalizedNumber;
          const resultStatus = extractedData['result status'] || extractedData['status'] || extractedData['الحالة'] || '';
          const name = extractedData['name'] || extractedData['الاسم'] || extractedData['اسم المكلف'] || '';
          const registeredWithVat = extractedData['registered with vat'] || extractedData['vat'] || '';
          const vatAccountNumber = extractedData['vat account number'] || extractedData['vat number'] || extractedData['رقم حساب ضريبة القيمة المضافة'] || '';

          console.log(`  Extracted fields:`, {
            searchType,
            number,
            resultStatus,
            name,
            registeredWithVat,
            vatAccountNumber
          });

          // Check if the result indicates "not registered" or "unavailable"
          if (
            resultStatus.toLowerCase().includes('not registered') ||
            resultStatus.toLowerCase().includes('unavailable') ||
            resultStatus.toLowerCase().includes('غير مسجل') ||
            resultStatus.toLowerCase().includes('غير متاح')
          ) {
            zatcaErrorMessage = `Certificate number found but status is: ${resultStatus}`;
            console.log(`  ⚠ Result Status indicates unavailable: ${resultStatus}`);
            break;
          }

          // Extract TIN from VAT Account Number (first 10 digits)
          let tin: string | undefined;
          let cleanVatNo: string | undefined;
          if (vatAccountNumber) {
            const vatDigits = toWesternDigits(vatAccountNumber).replace(/\D/g, '');
            if (vatDigits.length === 15 && vatDigits.startsWith('3') && vatDigits.endsWith('3')) {
              cleanVatNo = vatDigits;
              tin = vatDigits.substring(0, 10); // First 10 digits = TIN
            }
          }

          // Only consider it found if we have meaningful data
          if ((name || vatAccountNumber) && !resultStatus.toLowerCase().includes('not registered')) {
            resultData = {
              inputNumber: normalizedNumber,
              inputCategory: category,
              vatNo: cleanVatNo,
              tin,
              nameEn: name && !/[\u0600-\u06FF]/.test(name) ? name : undefined,
              nameAr: name && /[\u0600-\u06FF]/.test(name) ? name : undefined,
              taxpayerStatus: resultStatus || registeredWithVat,
              registeredWithVat,
              searchType,
            };
            resultFound = true;
            console.log(`  ✓ Successfully extracted taxpayer data`);
          } else {
            // Empty or invalid result
            zatcaErrorMessage = resultStatus || 'Unavailable / No matching record found on ZATCA';
            console.log(`  ⚠ Empty or invalid result`);
          }
        } catch (extractError) {
          console.error('  ⚠ Error extracting Search Result data:', extractError);
        }
      }
    }

    await browser.close();
    activeBrowser = null;

    // Return not found with ZATCA's exact error message
    if (zatcaErrorMessage) {
      return {
        success: false,
        status: 'not_found',
        inputNumber: normalizedNumber,
        inputCategory: category,
        message: zatcaErrorMessage,
      };
    }

    if (resultFound && resultData) {
      return {
        success: true,
        status: 'found',
        inputNumber: normalizedNumber,
        inputCategory: category,
        data: resultData,
        message: 'Successfully retrieved taxpayer information from ZATCA portal.',
      };
    }

    return {
      success: false,
      status: 'captcha_timeout',
      inputNumber: normalizedNumber,
      inputCategory: category,
      message:
        'Browser lookup timed out waiting for Search Result. Please retry, verify manually on the ZATCA Portal, or use Manual Entry.',
    };
  } catch (error) {
    if (activeBrowser) {
      await activeBrowser.close().catch(() => undefined);
      activeBrowser = null;
    }

    return {
      success: false,
      status: 'error',
      inputNumber: normalizedNumber,
      inputCategory: category,
      message:
        error instanceof Error
          ? `Browser automation failed: ${error.message}`
          : 'Browser automation encountered an unexpected error.',
    };
  }
}

export async function closeBrowserIfOpen(): Promise<void> {
  if (activeBrowser) {
    await activeBrowser.close().catch(() => undefined);
    activeBrowser = null;
  }
}
