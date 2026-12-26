// Turns the texts in db/articles into the format of the blog editor (lib/post-doc.ts).
// Understands: ## and ### headings, "- " lists, "> " quotes, ``` code, **bold** and [links](/address).

const text = (value, marks = []) => ({ type: 'text', text: value, ...(marks.length && { marks }) });

function inline(line) {
  return line.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((part) => {
    if (part.startsWith('**') && part.length > 4) return text(part.slice(2, -2), [{ type: 'bold' }]);
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    return link ? text(link[1], [{ type: 'link', attrs: { href: link[2] } }]) : text(part);
  });
}

const paragraph = (line) => ({ type: 'paragraph', content: inline(line) });

export function articleDoc(source) {
  const content = [];
  // Code may contain empty lines, so it is cut out before the rest is split into blocks.
  source.trim().split(/^```\n([\s\S]*?)\n```$/m).forEach((part, i) => {
    if (i % 2) return content.push({ type: 'codeBlock', content: [text(part)] });
    for (const block of part.trim().split(/\n{2,}/).filter(Boolean)) {
      const heading = /^(##|###) (.+)$/.exec(block);
      if (heading) content.push({ type: 'heading', attrs: { level: heading[1].length }, content: inline(heading[2]) });
      else if (block.startsWith('- ')) content.push({ type: 'bulletList', content: block.split('\n').map((l) => ({ type: 'listItem', content: [paragraph(l.slice(2))] })) });
      else if (block.startsWith('> ')) content.push({ type: 'blockquote', content: [paragraph(block.slice(2))] });
      else content.push(paragraph(block));
    }
  });
  return { type: 'doc', content };
}
