'use client';

import { Fragment, useEffect, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import type { State } from '@/app/admin/actions';

type Action = (state: State, form: FormData) => Promise<State>;

/**
 * Form for an admin action. Keeps what was typed when something is wrong. After a successful save, the fields are
 * rebuilt from the saved values, while the message stays.
 */
export function ActionForm({ action, children, className = 'form-grid' }: { action: Action; children: React.ReactNode; className?: string }) {
  const [state, run] = useFormState(action, {});
  const [saves, setSaves] = useState(0);
  useEffect(() => { if (state.ok) setSaves((n) => n + 1); if (state.open) window.location.assign(state.open); }, [state]);
  return (
    <form action={run} className={className}>
      <Fragment key={saves}>{children}</Fragment>
      {state.error && <p className="adm-note full" data-tone="bad" role="alert">{state.error}</p>}
      {state.ok && <p className="adm-note full" data-tone="ok" role="status">{state.ok}</p>}
    </form>
  );
}

export function Submit({ children, tone = 'ink', small, confirm, disabled, busy = 'Saving…' }: { children: React.ReactNode; tone?: 'ink' | 'accent' | 'danger' | 'plain'; small?: boolean; confirm?: string; disabled?: boolean; busy?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`btn btn--${tone}${small ? ' btn--sm' : ''}`} style={{ justifySelf: 'start' }} disabled={pending || disabled} onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {pending ? busy : children}
    </button>
  );
}

/** One button that runs an action. */
export function ActionButton({ action, ...rest }: { action: Action } & Parameters<typeof Submit>[0]) {
  return <ActionForm action={action} className="stack"><Submit {...rest} /></ActionForm>;
}
