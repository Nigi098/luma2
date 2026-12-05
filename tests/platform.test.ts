import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAdminOverview,
  loginAdmin,
  reconcileDonation,
  submitDonation,
  verifyAdminToken,
} from '../server/admin.ts';
import { scrubPii } from '../server/privacy.ts';

test('Admin authentication rejects invalid passcode and issues scoped token', () => {
  const invalid = loginAdmin('wrong-passcode');
  assert.equal(invalid, null);

  const valid = loginAdmin(process.env.ADMIN_ACCESS_CODE || 'TenaAdmin2026!');
  assert.ok(valid && valid.length > 20);
  assert.equal(verifyAdminToken(`Bearer ${valid}`), true);
  assert.equal(verifyAdminToken('Bearer invalid-token'), false);
});

test('Admin overview enforces k-anonymity and blocks raw evidence access', () => {
  const overview = getAdminOverview();
  assert.equal(overview.securitySettings.adminEvidenceAccessBlocked, true);
  assert.equal(overview.securitySettings.rlsEnforced, true);
  assert.equal(overview.securitySettings.notificationsDefaultOff, true);

  const suppressedCategory = overview.analytics.violenceCategories.find((c) => c.count === null);
  assert.ok(suppressedCategory, 'Small-group categories (<5) must be suppressed');
});

test('Donations start as pending_verification and require admin reconciliation', () => {
  const donation = submitDonation({
    amountEtb: 500,
    isAnonymous: true,
    transactionReference: 'FT2634100999',
  });
  assert.equal(donation.status, 'pending_verification');
  assert.equal(donation.targetAccount, '003111332674001');
  assert.equal(donation.donorAlias, 'Anonymous');

  const verified = reconcileDonation(donation.id, 'verified', 'Matched bank batch');
  assert.equal(verified?.status, 'verified');
});

test('PII scrubber redacts phone numbers and emails before AI processing', () => {
  const { scrubbedText, redactionCount } = scrubPii(
    'My phone is +251911223344 and email is survivor@example.com'
  );
  assert.ok(redactionCount >= 1);
  assert.equal(scrubbedText.includes('+251911223344'), false);
  assert.equal(scrubbedText.includes('survivor@example.com'), false);
});
