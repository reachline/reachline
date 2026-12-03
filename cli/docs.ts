// What `reachline docs` and `reachline skill` print. Read from the repository
// here; the bundle the server hands out has them inline (app/cli.vite.config.ts).
import { readdirSync, readFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url);
const text = (path: string) => readFileSync(new URL(path, ROOT), 'utf8');

// Syntax only the docs site uses: link previews, heading ids, and admonitions
// (`!!! note`, then the indented body, which is kept as plain paragraphs). The
// attributes are matched exactly, since a looser `{...}` would take inline YAML
// such as `{kind: device}`.
const ADMONITION = /^!!! .*\n\n?((?: {4}.*\n|\n)*)/gm;
const plain = (md: string) =>
  md
    .replaceAll('{ data-preview }', '')
    .replace(/ \{#[\w-]+\}$/gm, '')
    .replace(ADMONITION, (_, body: string) => body.replace(/^ {4}/gm, ''));

/** The user guide in docs/, by name (`concepts` for docs/concepts.md); not self-hosting. */
export const DOCS: Record<string, string> = Object.fromEntries(
  readdirSync(new URL('docs/', ROOT))
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f.slice(0, -3), plain(text(`docs/${f}`))]),
);

export const SKILL = text('cli/SKILL.md');
