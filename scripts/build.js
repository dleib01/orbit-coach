import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const JS_ORDER = [
  'src/state.js',
  'src/svg-art.js',
  'src/content.js',
  'src/imessage.js',
  'src/ui.js'
];

function stripModuleSyntax(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
}

const css = fs.readFileSync(path.join(rootDir, 'src/styles.css'), 'utf8');
const bundledJs = JS_ORDER
  .map((relPath) => {
    const raw = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    return `// --- ${relPath} ---\n${stripModuleSyntax(raw).trim()}`;
  })
  .join('\n\n')
  .replace(/<\/script>/gi, '<\\/script>');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Orbit — Personal Presence Coach</title>
  <style>
${css}
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
(() => {
'use strict';

${bundledJs}

  const boot = () => {
    const root = document.getElementById('app');
    if (root) initApp(root);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
  </script>
</body>
</html>
`;

const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outPath = path.join(distDir, 'orbit_coach.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built ${outPath} (${Buffer.byteLength(html, 'utf8')} bytes)`);
