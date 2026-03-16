// pages/loginPage.ts
import { expect, Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async goto(baseUrl: string) {
    // Common login route; adjust if needed for the target system
    await this.page.goto(`${baseUrl}/login`);
  }

  async login(email: string, password: string) {
    // These selectors are intentionally generic.
    await this.page.getByLabel(/email/i).fill(email);
    await this.page.getByLabel(/password/i).fill(password);
    await this.page.getByRole('button', { name: /log in|sign in/i }).click();
  }

  async assertLoggedIn() {
    // Generic assertion: not on login anymore
    await expect(this.page).not.toHaveURL(/login/i);
  }
}