import { site } from './site';

/** Phone number once the real one is in lib/site.ts, not the [placeholder]. */
const phone = site.contact.phone.startsWith('[') ? '' : site.contact.phone;
export const FORM_FAILED = `This couldn’t be sent, and nothing was saved. Check your connection and try again${phone ? `, or call us on ${phone}` : ''}.`;

/** Sends a form. Returns '' when it was saved, otherwise the message to show. */
export async function postForm(url: string, body: Record<string, unknown> | FormData): Promise<string> {
  try {
    const res = await fetch(url, body instanceof FormData ? { method: 'POST', body } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) return '';
    const data = await res.json().catch(() => null);
    return res.status < 500 && data?.error ? data.error : FORM_FAILED;
  } catch {
    return FORM_FAILED;
  }
}
