import { expect, Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  // Existing app login route (kept as-is)
  async goto(baseUrl: string) {
    await this.page.goto(`${baseUrl}/login`);
  }

  // Existing app login behavior (kept as-is)
  async login(email: string, password: string) {
    await this.page.getByLabel(/email/i).fill(email);
    await this.page.getByLabel(/password/i).fill(password);
    await this.page.getByRole('button', { name: /log in|sign in/i }).click();
  }

  async assertLoggedIn() {
    await expect(this.page).not.toHaveURL(/login/i);
  }

  // ✅ NEW: Gmail sign-in route (manual)
  async gotoGmailSignIn() {
    await this.page.goto('https://accounts.google.com/signin/v2/identifier?service=mail');
  }

  // ✅ NEW: Pause so YOU type credentials manually
  async pauseForManualGmailLogin() {
    await this.page.pause();
  }
}