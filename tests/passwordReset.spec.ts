// tests/passwordReset.spec.ts
import { test, expect } from '@playwright/test';
import { UserApiClient } from '../api/userApiClient';
import { GmailService } from '../services/gmailService';
import { extractResetLink } from '../utils/emailParser';
import { ResetPasswordPage } from '../pages/resetPasswordPage';
import { LoginPage } from '../pages/loginPage';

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

function getOr(name: string, fallback: string): string {
  const v = process.env[name];
  return v && v.trim() !== '' ? v : fallback;
}

test('Password reset E2E: API -> Email -> UI -> Login', async ({ request, page }) => {
  // Required env vars (assignment doesn’t provide actual endpoints; this makes it config-driven)
  const baseUrl = mustGet('BASE_URL');
  const apiBaseUrl = mustGet('API_BASE_URL');
  const endpoint = mustGet('RESET_PASSWORD_ENDPOINT');
  const email = mustGet('TEST_USER_EMAIL');
  const newPassword = mustGet('TEST_USER_NEW_PASSWORD');

  const gmailClientId = mustGet('GMAIL_CLIENT_ID');
  const gmailClientSecret = mustGet('GMAIL_CLIENT_SECRET');
  const gmailRefreshToken = mustGet('GMAIL_REFRESH_TOKEN');
  const gmailInbox = mustGet('GMAIL_TEST_INBOX');

  const apiAuthToken = getOr('API_AUTH_TOKEN', '');
  const subjectKeyword = getOr('RESET_EMAIL_SUBJECT_KEYWORD', 'reset');
  const timeoutMs = Number(getOr('EMAIL_POLL_TIMEOUT_MS', '180000'));
  const intervalMs = Number(getOr('EMAIL_POLL_INTERVAL_MS', '5000'));

  // 1) Trigger password reset via API
  const api = new UserApiClient(request);
  const apiResp = await api.triggerPasswordReset({
    apiBaseUrl,
    endpoint,
    email,
    authToken: apiAuthToken || undefined,
  });
  expect(apiResp.status).toBeGreaterThanOrEqual(200);

  // 2) Retrieve reset email via Gmail API (poll)
  const gmail = new GmailService({
    clientId: gmailClientId,
    clientSecret: gmailClientSecret,
    refreshToken: gmailRefreshToken,
  });

  // Gmail search query filters by inbox & subject keyword and recent messages
  const query = `to:${gmailInbox} subject:${subjectKeyword} newer_than:1d`;
  const msg = await gmail.waitForEmail({ query, timeoutMs, intervalMs });

  // 3) Extract reset link from email body
  const resetLink = extractResetLink(msg.body);

  // 4) Open link using UI automation, reset password
  await page.goto(resetLink);
  const resetPage = new ResetPasswordPage(page);
  await resetPage.setNewPassword(newPassword);
  await resetPage.submit();
  await resetPage.assertResetSuccess();

  // 5) Verify login works with new password
  const loginPage = new LoginPage(page);
  await loginPage.goto(baseUrl);
  await loginPage.login(email, newPassword);
  await loginPage.assertLoggedIn();
});