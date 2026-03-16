// utils/emailParser.ts
export function extractResetLink(emailBody: string): string {
  const urls = emailBody.match(/https?:\/\/[^\s"'<>]+/g) ?? [];

  // Prefer likely reset links
  const preferred = urls.find(u => /reset|password|token|verify/i.test(u));
  const link = preferred ?? urls[0];

  if (!link) {
    throw new Error(
      `No URL found in email body. Preview: ${emailBody.slice(0, 300)}`
    );
  }

  // Strip trailing punctuation that often appears in emails
  return link.replace(/[)\].,;]+$/g, '');
}