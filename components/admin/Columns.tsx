type Series = { name: string; color: string; values: number[] };

/** Round step that covers the highest value in four steps or fewer. */
function stepFor(max: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(1, max / 4)));
  return [1, 2, 5, 10].map((n) => n * size).find((s) => s * 4 >= max)!;
}
const words = (month: string, year: 'numeric' | undefined) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year, timeZone: 'UTC' });

/** Columns by month. Hover or focus a month for its values; the same values are in the table below. */
export default function Columns({ label, months, series, format = String, axis = 34 }: { label: string; months: string[]; series: Series[]; format?: (n: number) => string; axis?: number }) {
  const max = Math.max(...series.flatMap((s) => s.values));
  const step = stepFor(max);
  const top = Math.max(1, Math.ceil(max / step)) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <figure className="adm-chart" aria-label={label}>
      {series.length > 1 && <p className="adm-legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</p>}
      <div className="adm-plot" data-many={months.length > 6} style={{ '--axis': `${axis}px` } as React.CSSProperties}>
        {ticks.map((t) => <div key={t} className="adm-plot__line" style={{ bottom: `calc(26px + (100% - 26px) * ${t / top})` }}><span>{format(t)}</span></div>)}
        {months.map((m, i) => (
          <section key={m} className="adm-plot__month" tabIndex={0} aria-label={`${words(m, 'numeric')}: ${series.map((s) => `${s.name} ${format(s.values[i])}`).join(', ')}`}>
            {series.map((s) => <i key={s.name} style={{ height: `${(s.values[i] / top) * 100}%`, background: s.color }} />)}
            <small>{words(m, undefined)}</small>
            <div className="adm-plot__tip"><strong>{words(m, 'numeric')}</strong>{series.map((s) => <span key={s.name}><strong>{format(s.values[i])}</strong> {s.name}</span>)}</div>
          </section>
        ))}
      </div>
      <details>
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th>Month</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
          <tbody>{months.map((m, i) => <tr key={m}><td>{words(m, 'numeric')}</td>{series.map((s) => <td key={s.name}>{format(s.values[i])}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
