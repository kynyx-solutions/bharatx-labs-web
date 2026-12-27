import type { Button } from '@/lib/content/fields';
import { LinkButton } from './Marked';

export default function CtaBand({ band: b }: { band: { title: string; text: string; first: Button; second: Button } }) {
  if (!b.title) return null;
  return (
    <section className="section section--tint" style={{ paddingBlock: 80 }}>
      <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
        <div style={{ maxWidth: 720 }}>
          <h2 className="h2">{b.title}</h2>
          {b.text && <p className="lead" style={{ marginTop: 14, fontSize: 18 }}>{b.text}</p>}
        </div>
        <div className="row"><LinkButton to={b.first} tone="accent" /><LinkButton to={b.second} /></div>
      </div>
    </section>
  );
}
