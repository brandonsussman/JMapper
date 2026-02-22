/**
 * Generates index.html from index.json.
 * Run before dev/build so the HTML entry is driven by JSON.
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const config = JSON.parse(readFileSync(join(root, 'index.json'), 'utf-8'));

function attrs(obj) {
  return Object.entries(obj)
    .map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`))
    .join(' ');
}

const metaTags = (config.head?.meta ?? [])
  .map((m) => `<meta ${attrs(m)} />`)
  .join('\n    ');
const linkTags = (config.head?.link ?? [])
  .map((l) => `<link ${attrs(l)} />`)
  .join('\n    ');
const rootAttrs = config.body?.root ? attrs(config.body.root) : 'id="app"';
const scriptTags = (config.body?.scripts ?? [])
  .map((s) => `<script ${attrs(s)}></script>`)
  .join('\n    ');

const html = `<!doctype html>
<html lang="${config.lang ?? 'en'}">
  <head>
    ${metaTags}
    ${linkTags}
    <title>${config.title ?? ''}</title>
  </head>
  <body>
    <div ${rootAttrs}></div>
    ${scriptTags}
  </body>
</html>
`;

writeFileSync(join(root, 'index.html'), html);
console.log('Generated index.html from index.json');
