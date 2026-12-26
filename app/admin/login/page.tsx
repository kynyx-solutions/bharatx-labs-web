import { redirect } from 'next/navigation';
import { login } from '../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import { currentSession } from '@/lib/server/admin-session';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await currentSession()) redirect('/admin');
  return (
    <main className="adm-login">
      <div className="card">
        <h1>BharatX Labs admin</h1>
        <ActionForm action={login} className="stack">
          <label className="field">Email<input className="input" name="email" type="email" autoComplete="username" required autoFocus /></label>
          <label className="field">Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
          <Submit>Sign in</Submit>
        </ActionForm>
      </div>
    </main>
  );
}
