const SCORE = 82;

/** Sample AI Resume result. The ring and bars fill on scroll. Styles: `.resume-score` in globals.css. */
export default function ResumeScore() {
  return (
    <div className="resume-score" data-anim="score" role="img" aria-label={`Sample resume score: ${SCORE} out of 100`}>
      <div className="resume-score__ring">
        <svg viewBox="0 0 100 100" fill="none" strokeWidth="10" strokeLinecap="round">
          <circle cx="50" cy="50" r="43" stroke="var(--green-tint)" />
          <circle className="resume-score__fill" cx="50" cy="50" r="43" stroke="var(--green)" pathLength={100} strokeDasharray={`${SCORE} 100`} transform="rotate(-90 50 50)" />
        </svg>
        <strong data-anim="count">{SCORE}</strong>
      </div>
      <div className="resume-score__parts">
        <small>Sample resume score</small>
        {[['Skills match', 88], ['Keywords', 74], ['Format', 94]].map(([label, w]) => (
          <span key={label}>{label}<i><b style={{ width: `${w}%` }} /></i></span>
        ))}
      </div>
    </div>
  );
}
