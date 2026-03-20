import { test, expect } from '@playwright/test';
import { UserApiClient } from '../api/userApiClient';
import { GmailService } from '../services/gmailService';
import { extractResetLink } from '../utils/emailParser';
import { ResetPasswordPage } from '../pages/resetPasswordPage';
import { LoginPage } from '../pages/loginPage';

// ✅ PANEL DEMO TEST: opens Gmail sign-in and pauses for manual login
test('Gmail sign-in (manual)', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.gotoGmailSignIn();
  await loginPage.pauseForManualGmailLogin(); // you type email/password manually
});

// --- Existing env-based E2E (kept, but will skip if env not set) ---
const baseUrl = process.env.BASE_URL;
const apiBaseUrl = process.env.API_BASE_URL;

// Skip E2E if environment is not configured
test.skip(
  !baseUrl || !apiBaseUrl,
  'Environment not configured. Set BASE_URL and API_BASE_URL in .env to run end-to-end.'
);

function mustGet(name: string): string {
  const v = process.env[name];
  if (!v || v.trim() === '') throw new Error(`Missing env var: ${name}`);
  return v;
}

test('Password reset E2E: API -> Email -> UI -> Login', async ({ request, page }) => {
  const baseUrl = mustGet('BASE_URL');
  const apiBaseUrl = mustGet('API_BASE_URL');
  const endpoint = mustGet('RESET_PASSWORD_ENDPOINT');

  // NOTE: Everything below depends on your env + real app endpoints.
  // Keeping your structure intact:
  const api = new UserApiClient(request, apiBaseUrl);
  const gmail = new GmailService();
  const resetPage = new ResetPasswordPage(page);
  const loginPage = new LoginPage(page);

  // Trigger reset (API)
  await api.triggerPasswordReset(mustGet('TEST_USER_EMAIL'), endpoint);

  // Poll inbox, extract reset link
  const emailBody = await gmail.waitForResetEmail();
  const resetLink = extractResetLink(emailBody);

  // Reset password (UI)
  await resetPage.goto(resetLink);
  await resetPage.setNewPassword(mustGet('TEST_USER_NEW_PASSWORD'));

  // Login with new password (UI)
  await loginPage.goto(baseUrl);
  await loginPage.login(mustGet('TEST_USER_EMAIL'), mustGet('TEST_USER_NEW_PASSWORD'));
  await loginPage.assertLoggedIn();
});