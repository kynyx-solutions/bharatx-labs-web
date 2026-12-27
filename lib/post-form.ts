/** The phone number is on the page once it is saved in the admin. */
export function formFailed() {
  const phone = document.getElementById('main')?.dataset.phone;
  return `This couldn’t be sent, and nothing was saved. Check your connection and try again${phone ? `, or call us on ${phone}` : ''}.`;
}

/** Sends a form. Returns '' when it was saved, otherwise the message to show. */
export async function postForm(url: string, body: Record<string, unknown> | FormData): Promise<string> {
  try {
    const res = await fetch(url, body instanceof FormData ? { method: 'POST', body } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) return '';
    const data = await res.json().catch(() => null);
    return res.status < 500 && data?.error ? data.error : formFailed();
  } catch {
    return formFailed();
  }
}
