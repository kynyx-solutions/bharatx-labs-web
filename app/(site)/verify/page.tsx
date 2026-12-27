import { Suspense } from 'react';
import VerifyForm from '@/components/VerifyForm';
import Marked from '@/components/Marked';
import { content, writeTo } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/verify');

export default async function VerifyPage() {
  const [c, write] = await Promise.all([content('verify'), writeTo('verify')]);
  return (
    <>
      <section className="hero" style={{ paddingBottom: 120, textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 880 }}>
          {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
          <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 62px)' }}>{c.hero.title}</h1>
          {c.hero.text && <p className="lead" style={{ marginInline: 'auto', fontSize: 18 }}><Marked>{c.hero.text}</Marked></p>}
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 880, marginTop: -72 }}>
          <Suspense fallback={null}><VerifyForm write={write} /></Suspense>
          <div className="grid grid-240" style={{ marginTop: 32, gap: 16 }}>
            {c.help.items.map((x, i) => <div key={i} className="topline"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}
          </div>
        </div>
      </section>
    </>
  );
}
