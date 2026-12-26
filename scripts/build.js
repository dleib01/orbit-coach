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

function buildHtml({ pwa = false } = {}) {
  const pwaHead = pwa
    ? `
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Orbit" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#FAF7F2" />
  <link rel="manifest" href="./manifest.webmanifest" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />`
    : '';

  const swReg = pwa
    ? `
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Orbit — Personal Presence & Connection Coach</title>${pwaHead}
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
  }${swReg}
})();
  </script>
</body>
</html>
`;
}

const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const singleHtml = buildHtml({ pwa: false });
const outPath = path.join(distDir, 'orbit_coach.html');
fs.writeFileSync(outPath, singleHtml, 'utf8');

const docsDir = path.join(rootDir, 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'index.html'), buildHtml({ pwa: true }), 'utf8');
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

const publicDir = path.join(rootDir, 'public');
if (fs.existsSync(publicDir)) {
  for (const file of fs.readdirSync(publicDir)) {
    fs.copyFileSync(path.join(publicDir, file), path.join(docsDir, file));
  }
}

console.log(`Built ${outPath} (${Buffer.byteLength(singleHtml, 'utf8')} bytes) + docs/ PWA site`);
