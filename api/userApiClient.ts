// api/userApiClient.ts
import { APIRequestContext, expect } from '@playwright/test';

export class UserApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async triggerPasswordReset(params: {
    apiBaseUrl: string;
    endpoint: string;
    email: string;
    authToken?: string;
  }): Promise<{ status: number; body: any }> {
    const { apiBaseUrl, endpoint, email, authToken } = params;
    const url = `${apiBaseUrl}${endpoint}`;

    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (authToken) headers.authorization = `Bearer ${authToken}`;

    const resp = await this.request.post(url, { headers, data: { email } });

    expect(resp.ok(), `Password reset API failed: ${resp.status()} ${url}`).toBeTruthy();

    const text = await resp.text();
    let body: any;
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }

    return { status: resp.status(), body };
  }
}