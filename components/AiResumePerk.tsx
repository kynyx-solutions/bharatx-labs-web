import { content } from '@/lib/server/content';
import Marked, { LinkButton } from './Marked';

export default async function AiResumePerk({ badge, title }: { badge?: string; title?: string }) {
  const { resume: r } = await content('general');
  if (!r.title) return null;
  return (
    <div id="ai-resume" className="card card--warm" style={{ borderRadius: 24, padding: 'clamp(28px, 4vw, 56px)' }}>
      <div className="split">
        <div className="side" style={{ flexBasis: 360 }}>
          {(badge || r.badge) && <span className="pill-accent">{badge || r.badge}</span>}
          <h2 className="h2" style={{ marginTop: 18 }}>{title || r.title}</h2>
          {r.text && <p style={{ margin: '18px 0 24px', fontSize: 17 }}><Marked>{r.text}</Marked></p>}
          <div className="row" style={{ gap: '14px 20px' }}>
            <LinkButton to={r.button} tone="accent" />
            {r.validity && <span className="small" style={{ color: 'var(--text-3)' }}>Free for {r.validity}</span>}
          </div>
        </div>
        {r.points.length > 0 && (
          <div className="grow grid grid-240" style={{ flexBasis: 520, gap: 16 }}>
            {r.points.map((p, i) => <div key={i} className="card"><h3>{p.title}</h3><p><Marked>{p.text}</Marked></p></div>)}
          </div>
        )}
      </div>
    </div>
  );
}
