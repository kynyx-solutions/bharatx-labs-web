import CertificatePortal from '@/components/CertificatePortal';
import Marked from '@/components/Marked';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/my-certificate');

export default async function MyCertificatePage() {
  const [c, { resume }] = await Promise.all([content('certificate'), content('general')]);
  return (
    <>
      <section className="hero" style={{ paddingBottom: 120, textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 880 }}>
          {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
          <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 60px)' }}>{c.hero.title}</h1>
          {c.hero.text && <p className="lead" style={{ marginInline: 'auto', fontSize: 18 }}><Marked>{c.hero.text}</Marked></p>}
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 920, marginTop: -72 }}>
          <CertificatePortal resume={resume.button} />
          <div className="grid grid-240" style={{ marginTop: 32, gap: 16 }}>
            {c.help.items.map((x, i) => <div key={i} className="topline"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}
          </div>
        </div>
      </section>
    </>
  );
}
