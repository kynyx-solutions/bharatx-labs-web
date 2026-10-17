export default function PageHero({ eyebrow, title, lead, children, center = false }: { eyebrow: string; title: string; lead?: string; children?: React.ReactNode; center?: boolean }) {
  return (
    <section className="hero">
      <div className="container" style={center ? { textAlign: 'center', maxWidth: 920 } : undefined}>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h1" style={{ maxWidth: center ? undefined : 980, marginInline: center ? 'auto' : undefined }}>{title}</h1>
        {lead && <p className="lead" style={center ? { marginInline: 'auto' } : undefined}>{lead}</p>}
        {children}
      </div>
    </section>
  );
}
