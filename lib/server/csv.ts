/** CSV download that opens correctly in Excel, Hindi text included. */
export function csvResponse(name: string, header: string[], body: (string | number | null | undefined)[][]) {
  const cell = (v: string | number | null | undefined) => {
    let s = String(v ?? '');
    // Excel would run text that starts like this as a formula, and anyone can type into the website's forms.
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = `\uFEFF${[header, ...body].map((r) => r.map(cell).join(',')).join('\r\n')}`;
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'private, no-store' } });
}
