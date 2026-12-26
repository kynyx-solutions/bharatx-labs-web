/** Small picture beside each service on /solutions. Decorative, with sample data. Styles: `.sol-art` in globals.css. */
const art = {
  strategy: (
    <div className="sol-art__sheet">
      <b>Best first projects</b>
      {[['Lead follow-up', 92], ['Invoice entry', 68], ['Monthly reports', 44]].map(([label, w]) => (
        <span key={label} className="sol-art__bar"><i style={{ width: `${w}%` }} />{label}</span>
      ))}
    </div>
  ),
  automation: (
    <div className="sol-art__flow">
      <div className="sol-art__sheet"><b>Invoice</b><u /><u /><u /></div>
      <svg width="34" height="20" viewBox="0 0 34 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10h28M22 3l8 7-8 7" /></svg>
      <div className="sol-art__sheet sol-art__table"><b>Accounts</b>{Array.from({ length: 6 }, (_, i) => <u key={i} />)}</div>
    </div>
  ),
  enterprise: (
    <div className="sol-art__chat">
      <span>How many casual leaves do I get?</span>
      <span>12 a year. <em>Source: HR policy, page 4</em></span>
    </div>
  ),
  workforce: (
    <div className="sol-art__sheet">
      <b>Team training</b>
      {['HR', 'Finance', 'Sales'].map((t, i) => (
        <span key={t} className="sol-art__team">{t}<span>{[0, 1, 2, 3].map((d) => <i key={d} data-on={d < 4 - i} />)}</span></span>
      ))}
    </div>
  ),
};

export default function SolutionArt({ name }: { name: keyof typeof art }) {
  return <div className="sol-art" data-art={name} aria-hidden="true">{art[name]}</div>;
}
