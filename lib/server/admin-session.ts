import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { findSession, SESSION_HOURS } from './auth';

const COOKIE = 'bxl_admin';

export const sessionToken = () => cookies().get(COOKIE)?.value;
export const currentSession = cache(() => findSession(sessionToken()));

export function setSessionCookie(token: string) {
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/admin', maxAge: SESSION_HOURS * 3600 });
}
export const clearSessionCookie = () => cookies().set(COOKIE, '', { path: '/admin', maxAge: 0 });

/** Call at the top of every admin page, action and download. A layout alone does not protect the pages inside it. */
export async function requireAdmin() {
  const session = await currentSession();
  if (!session) redirect('/admin/login');
  return { id: session.id, email: session.email };
}
