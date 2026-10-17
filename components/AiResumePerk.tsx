import { site } from '@/lib/site';

const features = [
  ['ATS resume score', 'Upload your resume and get a score out of 100, the skills found and what to fix for your target role.'],
  ['Resume builder', 'Ten sections, four templates, a live preview and a clean PDF download.'],
  ['Mock interviews with Aria', 'Role-specific questions read aloud. Answer on camera and see which key points you covered.'],
  ['Connect with industry', 'Get matched to roles with a clear fit score, and connect with recruiters and industry experts.'],
];

export default function AiResumePerk({ badge = 'FREE with every course', title = 'Free AI Resume subscription for every learner.' }: { badge?: string; title?: string }) {
  return (
    <div id="ai-resume" className="card card--dark" style={{ borderRadius: 24, padding: 'clamp(28px, 4vw, 56px)' }}>
      <div className="split">
        <div className="side" style={{ flexBasis: 360 }}>
          <span className="pill-accent">{badge}</span>
          <h2 className="h2" style={{ marginTop: 18 }}>{title}</h2>
          <p style={{ margin: '18px 0 24px', fontSize: 17 }}>
            Everyone who joins a BharatX Labs program gets a free subscription to AI Resume, to build a strong resume, practise interviews and get in front of industry.
          </p>
          <div className="row" style={{ gap: '14px 20px' }}>
            <a href={site.aiResumeUrl} className="btn btn--accent" target="_blank" rel="noopener">Explore AI Resume</a>
            <span className="small" style={{ color: 'var(--on-dark-3)' }}>Validity: [X months] from enrollment</span>
          </div>
        </div>
        <div className="grow grid grid-240" style={{ flexBasis: 520, gap: 16 }}>
          {features.map(([h, p]) => (
            <div key={h} className="card card--panel"><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
      </div>
    </div>
  );
}
