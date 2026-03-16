// pages/resetPasswordPage.ts
import { expect, Page } from '@playwright/test';

export class ResetPasswordPage {
  constructor(private readonly page: Page) {}

  async setNewPassword(newPassword: string) {
    await this.page.getByLabel(/new password/i).fill(newPassword);
    await this.page.getByLabel(/confirm password/i).fill(newPassword);
  }

  async submit() {
    await this.page.getByRole('button', { name: /reset|submit|save/i }).click();
  }

  async assertResetSuccess() {
    // Generic assertion: left reset page
    await expect(this.page).not.toHaveURL(/reset/i);
  }
}