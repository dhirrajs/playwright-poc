// services/gmailService.ts
import { google } from 'googleapis';

type GmailConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
};

export class GmailService {
  private gmail;

  constructor(cfg: GmailConfig) {
    const oauth2Client = new google.auth.OAuth2(cfg.clientId, cfg.clientSecret);
    oauth2Client.setCredentials({ refresh_token: cfg.refreshToken });
    this.gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  }

  /**
   * Polls the inbox until a message matching the Gmail search query is found.
   * Example query: `to:test@gmail.com subject:reset newer_than:1d`
   */
  async waitForEmail(params: {
    query: string;
    timeoutMs: number;
    intervalMs: number;
  }): Promise<{ messageId: string; subject: string; body: string }> {
    const { query, timeoutMs, intervalMs } = params;
    const start = Date.now();

    while (Date.now() - start < timeoutMs) {
      const list = await this.gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: 5,
      });

      const messages = list.data.messages ?? [];
      if (messages.length > 0) {
        const messageId = messages[0].id!;
        const msg = await this.gmail.users.messages.get({
          userId: 'me',
          id: messageId,
          format: 'full',
        });

        const headers = msg.data.payload?.headers ?? [];
        const subject =
          headers.find(h => h.name?.toLowerCase() === 'subject')?.value ?? '';

        const body = this.extractBody(msg.data.payload);
        return { messageId, subject, body };
      }

      await new Promise(res => setTimeout(res, intervalMs));
    }

    throw new Error(`Timed out after ${timeoutMs}ms waiting for email: ${query}`);
  }

  private extractBody(payload: any): string {
    const decode = (data?: string) => {
      if (!data) return '';
      const cleaned = data.replace(/-/g, '+').replace(/_/g, '/');
      return Buffer.from(cleaned, 'base64').toString('utf-8');
    };

    // Simple payload body
    if (payload?.body?.data) return decode(payload.body.data);

    // Multipart emails (walk parts)
    const walk = (part: any): string => {
      if (!part) return '';
      if (part.body?.data) return decode(part.body.data);
      if (Array.isArray(part.parts)) {
        for (const p of part.parts) {
          const out = walk(p);
          if (out) return out;
        }
      }
      return '';
    };

    return walk(payload);
  }
}