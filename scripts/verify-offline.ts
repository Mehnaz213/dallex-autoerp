import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { deleteCustomer, getCustomerByCode, upsertCustomer } from '../server/db.ts';
import { processUploadedDocuments, terminateOcrWorker } from '../server/extractor.ts';
import { OFFLINE_EXTRACTION_FIXTURES } from '../server/fixtures.ts';
import { isFormLabelNoise } from '../server/normalize.ts';
import { lookupVatOnZatca } from '../server/vatLookup.ts';

async function run() {
  console.log('=== Dallex AutoERP Offline Fixture & Workflow Verification ===\n');

  // 1. Verify Form-Label Noise Blocker
  assert.equal(isFormLabelNoise('VAT Registration Numbel'), true);
  assert.equal(isFormLabelNoise('VAT Registration Number'), true);
  assert.equal(isFormLabelNoise('Taxpayer Name'), true);
  assert.equal(isFormLabelNoise('شركة ذات مسؤولية محدودة'), true);
  assert.equal(isFormLabelNoise('شركة الأوائل الوطنية للمقاولات'), false);
  console.log('[PASS] Form-label & legal-form noise rejection verified.');

  // 2. Verify All 10 Local Statutory Document Fixtures Offline
  for (const fx of OFFLINE_EXTRACTION_FIXTURES) {
    console.log(`\n[TEST] Starting fixture: ${fx.fileName}`);
    const absPath = path.resolve(process.cwd(), fx.filePath);
    assert.ok(fs.existsSync(absPath), `Missing fixture file: ${absPath}`);
    const buffer = fs.readFileSync(absPath);
    const ext = path.extname(fx.fileName).toLowerCase();
    const mime =
      ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : 'image/jpeg';

    const result = await processUploadedDocuments([
      {
        originalname: fx.fileName,
        mimetype: mime,
        size: buffer.length,
        buffer,
      },
    ], { skipDuplicateCheck: true });

    const c = result.canonical;
    assert.ok(
      !c.company_name_en || !isFormLabelNoise(c.company_name_en),
      `${fx.fileName}: company_name_en leaked noise: ${c.company_name_en}`
    );

    for (const [key, expectedVal] of Object.entries(fx.expectedCanonical)) {
      if (key === 'expectedBranchCrs') {
        const expectedCrs = expectedVal as string[];
        const actualCrs = c.branches.map((b) => b.crNumber);
        for (const cr of expectedCrs) {
          assert.ok(
            actualCrs.includes(cr),
            `${fx.fileName}: missing branch CR ${cr} (got ${JSON.stringify(actualCrs)})`
          );
        }
        continue;
      }
      const actualVal = (c as unknown as Record<string, unknown>)[key];
      assert.equal(
        actualVal,
        expectedVal,
        `${fx.fileName}: expected ${key}=${JSON.stringify(expectedVal)}, got ${JSON.stringify(actualVal)}`
      );
    }

    console.log(`[PASS] Fixture ${fx.fileName}`);
  }

  // 3. Verify Offline Certificate Lookup (Invalid -> Unsaved CAPTCHA Fallback -> Saved Match)
  const badCert = await lookupVatOnZatca('12345', 'VAT Certificate Number');
  assert.equal(badCert.statusCode, 400);
  assert.equal(badCert.payload.status, 'invalid');

  const unsavedCert = await lookupVatOnZatca('١٠٠٢٤١١١٠٨٠٩١٨٩', 'VAT Certificate Number', { skipLocalCache: true });
  assert.equal(unsavedCert.statusCode, 200);
  assert.equal(unsavedCert.payload.status, 'captcha_required');
  assert.equal(unsavedCert.payload.manual_verification, true);
  assert.equal(unsavedCert.payload.vat_no, '100241110809189');
  assert.ok(unsavedCert.payload.portal_url?.includes('zatca.gov.sa'));
  assert.equal(unsavedCert.payload.fallback_options?.length, 2);
  console.log('[PASS] Offline certificate validation, Arabic-Indic normalization, and CAPTCHA fallback verified.');

  // 4. Verify Local DB Save -> Certificate Lookup Match -> Read -> Cleanup
  const testCode = 'C9876';
  const testCertNo = '100241110809189';
  const saved = upsertCustomer({
    code: testCode,
    arabicName: 'شركة الأوائل الوطنية للمقاولات',
    vatNo: '300440002700003',
    identificationNo: '2050012782',
    city: 'Dammam',
    cityAr: 'الدمام',
    vatMetadata: {
      certificateNumber: testCertNo,
      vatNumber: '300440002700003',
    },
  });
  assert.equal(saved.code, testCode);

  const fetched = getCustomerByCode(testCode);
  assert.equal(fetched?.vatNo, '300440002700003');
  assert.equal(fetched?.vatMetadata?.certificateNumber, testCertNo);

  const savedCertLookup = await lookupVatOnZatca(testCertNo, 'VAT Certificate Number');
  assert.equal(savedCertLookup.statusCode, 200);
  assert.equal(savedCertLookup.payload.success, true);
  assert.equal(savedCertLookup.payload.data?.certificateNo, testCertNo);

  assert.equal(deleteCustomer(testCode), true);
  console.log('[PASS] Local repository persistence & certificate cache lookup verified.');

  await terminateOcrWorker();
  console.log('\nALL OFFLINE CHECKS PASSED.');
  
  // Force exit after a short delay to ensure cleanup completes
  setTimeout(() => {
    console.log('Exiting...');
    process.exit(0);
  }, 500);
}

run().catch(async (err) => {
  console.error('\n[FAIL]', err);
  await terminateOcrWorker().catch(() => undefined);
  process.exit(1);
});
