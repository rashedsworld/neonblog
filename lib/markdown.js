import { Marked } from 'marked';
import { slugify } from './util.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Only web, mail, same-site and in-page links are allowed.
const safeUrl = (url) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(String(url).trim());

export function renderMarkdown(source) {
  const toc = [];
  const used = new Map();
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      // Raw HTML in a post is shown as text, never run.
      html({ text }) { return escape(text); },
      link({ href, tokens }) {
        const label = this.parser.parseInline(tokens);
        return safeUrl(href) ? `<a href="${escape(href)}" rel="noopener">${label}</a>` : label;
      },
      image({ href, text }) {
        return safeUrl(href) ? `<img src="${escape(href)}" alt="${escape(text)}" loading="lazy">` : escape(text);
      },
      heading({ tokens, depth, text }) {
        const base = slugify(text) || 'section';
        const n = used.get(base) || 0;
        used.set(base, n + 1);
        const id = n ? `${base}-${n}` : base;
        const level = Math.min(Math.max(depth, 2), 4);
        if (level < 4) toc.push({ id, level, text: text.replace(/[*_`\[\]]/g, '') });
        return `<h${level} id="${id}">${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
    },
  });
  return { html: marked.parse(String(source)), toc };
}
