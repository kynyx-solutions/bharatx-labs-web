'use server';

import { revalidatePath } from 'next/cache';
import { draftMode, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { CourseStatus } from '@/lib/labels';
import { clearSessionCookie, requireAdmin, sessionToken, setSessionCookie } from '@/lib/server/admin-session';
import { audit, type Admin } from '@/lib/server/audit';
import * as auth from '@/lib/server/auth';
import * as batches from '@/lib/server/batches';
import * as pageContent from '@/lib/server/content';
import * as certs from '@/lib/server/certs';
import * as courses from '@/lib/server/courses';
import { hasFile, savePublicPhoto } from '@/lib/server/files';
import * as leads from '@/lib/server/leads';
import { clientIp } from '@/lib/server/limits';
import { mailReady, sendMail } from '@/lib/server/mail';
import * as posts from '@/lib/server/posts';
import * as seo from '@/lib/server/seo';
import * as publishing from '@/lib/server/publish';
import { alertEmail, setSetting } from '@/lib/server/settings';
import * as students from '@/lib/server/students';
import { isEmail, text, today, UserError, whole } from '@/lib/server/util';

/** `open`: an address to load afresh, such as a preview. `base`: when a page was last saved. */
export type State = { ok?: string; error?: string; url?: string; open?: string; base?: string };
type Result = State & { go?: string };

async function attempt(work: () => Promise<Result>): Promise<State> {
  let result: Result;
  try {
    result = await work();
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    console.error('[admin]', e);
    return { error: 'Something went wrong and nothing was saved. Try again.' };
  }
  if (result.go) redirect(result.go);
  return result;
}

/** After saving something the website shows. It gets there only through `publishSite`. */
const SAVED = 'Saved. It goes on the website when you publish.';

/**
 * Every action except login goes through here: no admin, no action. `site` also refreshes the public pages, for Publish and
 * for the seats that are left.
 */
async function asAdmin(work: (admin: Admin) => Promise<Result>, site = false): Promise<State> {
  const admin = await requireAdmin();
  return attempt(async () => {
    const result = await work(admin);
    revalidatePath(site ? '/' : '/admin', 'layout');
    return result;
  });
}

/* Login */

export async function login(_: State, form: FormData): Promise<State> {
  return attempt(async () => {
    setSessionCookie(await auth.login(text(form.get('email'), 160), String(form.get('password') ?? '').slice(0, 200), clientIp(headers())));
    return { go: '/admin' };
  });
}
export async function logout() {
  const token = sessionToken();
  if (token) await auth.endSession(token);
  clearSessionCookie();
  draftMode().disable();
  redirect('/admin/login');
}

/* Leads */

export async function addLead(_: State, form: FormData) {
  return asAdmin(async (a) => ({ go: `/admin/leads/${await leads.addLead(a, form)}` }));
}
export async function updateLead(id: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await leads.updateLead(a, id, form); return { ok: 'Saved.' }; });
}
export async function deleteLead(id: string) {
  return asAdmin(async (a) => { await leads.deleteLead(a, id); return { go: '/admin/leads' }; });
}
export async function convertLead(id: string) {
  return asAdmin(async (a) => ({ go: `/admin/students/${await leads.convertLead(a, id)}` }));
}

/* Students */

export async function saveStudent(id: string | null, _: State, form: FormData) {
  return asAdmin(async (a) => { const saved = await students.saveStudent(a, id, form); return id ? { ok: 'Saved.' } : { go: `/admin/students/${saved}` }; });
}
export async function eraseStudent(id: string) {
  return asAdmin(async (a) => { await students.eraseStudent(a, id); return { ok: 'Personal data erased.' }; });
}
export async function useRequestPhoto(enrollmentId: string) {
  return asAdmin(async (a) => { await students.useRequestPhoto(a, enrollmentId); return {}; });
}
export async function enrollStudent(studentId: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await students.enrollStudent(a, studentId, form); return { ok: 'Added to the batch as Pending.' }; });
}
export async function updateEnrollment(id: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await students.updateEnrollment(a, id, form); return { ok: 'Saved.' }; }, true);
}
export async function addPayment(enrollmentId: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await students.addPayment(a, enrollmentId, form); return { ok: 'Payment added.' }; });
}
export async function deletePayment(id: string) {
  return asAdmin(async (a) => { await students.deletePayment(a, id); return {}; });
}

/* Courses and batches */

export async function saveCourse(id: string | null, _: State, form: FormData) {
  return asAdmin(async (a) => { const saved = await courses.saveCourse(a, id, form); return id ? { ok: SAVED } : { go: `/admin/courses/${saved}` }; });
}
export async function setCourseStatus(id: string, status: CourseStatus) {
  return asAdmin(async (a) => { await courses.setCourseStatus(a, id, status); return {}; });
}
/** `stay`: used in the list, which simply loses the row. */
export async function deleteCourse(id: string, stay: boolean) {
  return asAdmin(async (a) => { await courses.deleteCourse(a, id); return stay ? {} : { go: '/admin/courses' }; });
}
export async function saveCourseOrder(_: State, form: FormData) {
  return asAdmin(async (a) => { await courses.saveCourseOrder(a, form.get('ids')); return { ok: 'Order saved. It goes on the website when you publish.' }; });
}
export async function saveBatch(id: string | null, _: State, form: FormData) {
  return asAdmin(async (a) => { const saved = await batches.saveBatch(a, id, form); return id ? { ok: SAVED } : { go: `/admin/batches/${saved}` }; });
}
export async function deleteBatch(id: string) {
  return asAdmin(async (a) => { await batches.deleteBatch(a, id); return { go: '/admin/batches' }; });
}
export async function saveResults(batchId: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await students.saveResults(a, batchId, form); return { ok: 'Results saved.' }; }, true);
}

/* Blog */

export async function savePost(id: string | null, _: State, form: FormData) {
  return asAdmin(async (a) => { const saved = await posts.savePost(a, id, form); return id ? { ok: SAVED } : { go: `/admin/blog/${saved}` }; });
}
export async function setPostStatus(id: string, status: 'draft' | 'published') {
  return asAdmin(async (a) => { await posts.setPostStatus(a, id, status); return {}; });
}
export async function deletePost(id: string, stay: boolean) {
  return asAdmin(async (a) => { await posts.deletePost(a, id); return stay ? {} : { go: '/admin/blog' }; });
}
/** Called by the editor for a photo inside an article. Returns its address. */
export async function uploadPhoto(form: FormData): Promise<State> {
  await requireAdmin();
  return attempt(async () => {
    const photo = form.get('photo');
    if (!hasFile(photo)) throw new UserError('Choose a photo.');
    return { url: `/media/${await savePublicPhoto(photo)}` };
  });
}

/* Website texts */

/** `then`: only save, or save and show the preview. */
export async function savePage(id: string, json: string, base: string, then: 'save' | 'preview'): Promise<State> {
  return asAdmin(async (a) => {
    const saved = await pageContent.savePage(a, String(id), String(json), String(base));
    return { base: saved, ok: SAVED, ...(then === 'preview' && { open: `/admin/preview/website?page=${id}` }) };
  });
}
export async function restorePage(id: string, version: number | 'start') {
  return asAdmin(async (a) => { await pageContent.restorePage(a, id, version); return { open: `/admin/content/${id}` }; });
}
export async function discardDraft(id: string) {
  return asAdmin(async (a) => { await pageContent.discardDraft(a, id); return { open: `/admin/content/${id}` }; });
}

/* Google */

export async function savePageSeo(path: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await seo.savePageSeo(a, path, form); return { ok: SAVED }; });
}
export async function saveSiteCodes(_: State, form: FormData) {
  return asAdmin(async (a) => { await seo.saveSiteCodes(a, form); return { ok: SAVED }; });
}

/* Publish */

/** The only way anything saved in the admin reaches the website. */
export async function publishSite(_: State) {
  return asAdmin(async (a) => ({ ok: (await publishing.publishSite(a)) ? 'Published. The website shows all your changes now.' : 'Nothing was waiting.' }), true);
}

/* Certificates */

export async function issueCertificates(batchId: string, only: string | null, _: State, form: FormData) {
  return asAdmin(async (a) => { await certs.issueCertificates(a, batchId, only, form); return { go: '/admin/certificates' }; });
}
export async function correctCertificate(id: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await certs.correctCertificate(a, id, form); return { ok: 'Saved. The certificate and its PDF now show the new details.' }; });
}
export async function cancelCertificate(id: string, _: State, form: FormData) {
  return asAdmin(async (a) => { await certs.cancelCertificate(a, id, text(form.get('reason'), 500)); return {}; });
}

/* Settings */

export async function saveAlertEmail(_: State, form: FormData) {
  return asAdmin(async (a) => {
    const email = text(form.get('alert_email'), 160);
    if (email && !isEmail(email)) throw new UserError('Enter a valid email address.');
    await setSetting('alert_email', email);
    await audit(a, 'edit', 'settings', '', 'Changed the alert email');
    return { ok: 'Saved.' };
  });
}
export async function sendTestAlert() {
  return asAdmin(async () => {
    const to = await alertEmail();
    if (!mailReady()) throw new UserError('Email is not set up on the server yet.');
    if (!to) throw new UserError('Save an alert email first.');
    if (!(await sendMail(to, 'Test alert from your website', 'Alerts about new enquiries and seat requests will arrive here.'))) throw new UserError('The email could not be sent. Check the email settings on the server.');
    return { ok: `Sent to ${to}.` };
  });
}
export async function saveNextNumber(_: State, form: FormData) {
  return asAdmin(async (a) => { await certs.setNextNumber(a, Number(today().slice(0, 4)), whole(form.get('next'), 'The next number', 1, 9999999)); return { ok: 'Saved.' }; });
}
export async function changePassword(_: State, form: FormData) {
  return asAdmin(async (a) => {
    const next = String(form.get('next') ?? '');
    if (next !== String(form.get('again') ?? '')) throw new UserError('The two new passwords are different.');
    if (next.length > 200) throw new UserError('The new password is too long.');
    await auth.changePassword(a, String(form.get('current') ?? '').slice(0, 200), next, sessionToken()!);
    return { ok: 'Password changed. Other devices are signed out.' };
  });
}
