'use client';

/** Small accessible tab row used by the news, stories and blog filters. */
export default function FilterTabs<T extends string>({ label, options, value, onChange }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="tabs" style={{ marginBottom: 24 }}>
      {options.map(([id, text]) => (
        <button key={id} type="button" role="tab" className="tab" aria-selected={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
