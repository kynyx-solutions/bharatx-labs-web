import Link from 'next/link';

type Action = { href: string; label: string; external?: boolean };
export default function CtaBand({ title, text, primary, secondary }: { title: string; text?: string; primary: Action; secondary?: Action }) {
  return (
    <section className="section section--tint" style={{ paddingBlock: 80 }}>
      <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
        <div style={{ maxWidth: 720 }}>
          <h2 className="h2">{title}</h2>
          {text && <p className="lead" style={{ marginTop: 14, fontSize: 18 }}>{text}</p>}
        </div>
        <div className="row">
          <Link href={primary.href} className="btn btn--accent">{primary.label}</Link>
          {secondary && <Link href={secondary.href} className="btn btn--outline">{secondary.label}</Link>}
        </div>
      </div>
    </section>
  );
}
