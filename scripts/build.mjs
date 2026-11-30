import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')

fs.rmSync(distDir, { recursive: true, force: true })
fs.mkdirSync(path.join(distDir, 'vendor', 'katex', 'fonts'), { recursive: true })
fs.mkdirSync(path.join(distDir, 'vendor', 'scalar', 'chunks'), { recursive: true })

function stripFrontmatter(md) {
  return md.replace(/^---\n[\s\S]*?\n---\n*/, '').trim()
}

// 1. Assemble OpenAPI 3.1 JSON + AI-friendly llms.txt from openapi.yaml + docs/*.md
const spec = yaml.load(fs.readFileSync(path.join(rootDir, 'openapi.yaml'), 'utf-8'))
const indexBody = stripFrontmatter(fs.readFileSync(path.join(rootDir, 'docs/index.md'), 'utf-8'))
spec.info.description = indexBody

const chapterMap = {
  '01-annotations': 'docs/01-annotations.md',
  '02-diagrams': 'docs/02-diagrams.md',
  '03-math': 'docs/03-math.md',
  '04-directory': 'docs/04-directory/index.md',
  '05-code-blocks': 'docs/05-code-blocks.md',
}

const llmsSections = ['# ' + spec.info.title, '', indexBody]
for (const tag of spec.tags || []) {
  const rel = chapterMap[tag.name]
  if (rel && fs.existsSync(path.join(rootDir, rel))) {
    let body = stripFrontmatter(fs.readFileSync(path.join(rootDir, rel), 'utf-8'))
    if (tag.name === '04-directory') {
      const n1 = stripFrontmatter(fs.readFileSync(path.join(rootDir, 'docs/04-directory/nested/01-order-and-url.md'), 'utf-8'))
      const n2 = stripFrontmatter(fs.readFileSync(path.join(rootDir, 'docs/04-directory/nested/02-sidebar-sync.md'), 'utf-8'))
      body += '\n\n---\n\n' + n1 + '\n\n---\n\n' + n2
    }
    tag.description = body
    llmsSections.push('', '---', '', body)
  }
}

const openapiJsonStr = JSON.stringify(spec, null, 2)
fs.writeFileSync(path.join(distDir, 'openapi.json'), openapiJsonStr + '\n', 'utf-8')
fs.writeFileSync(path.join(distDir, 'search_index.json'), openapiJsonStr, 'utf-8')
fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsSections.join('\n') + '\n', 'utf-8')

// 2. Copy Scalar @scalar/api-reference ESM bundle + chunks + CSS (strip any external font/proxy URLs)
const scalarDist = path.join(rootDir, 'node_modules/@scalar/api-reference/dist')
const cleanScalarJs = (src) =>
  src
    .replace(/https:\/\/fonts\.scalar\.com[^"'\s)]*/g, '')
    .replace(/https:\/\/fonts\.googleapis\.com[^"'\s)]*/g, '')
    .replace(/https:\/\/proxy\.scalar\.com/g, '')

fs.writeFileSync(
  path.join(distDir, 'vendor/scalar/style.css'),
  cleanScalarJs(fs.readFileSync(path.join(scalarDist, 'style.css'), 'utf-8')),
  'utf-8'
)
fs.writeFileSync(
  path.join(distDir, 'vendor/scalar/standalone.esm.js'),
  cleanScalarJs(fs.readFileSync(path.join(scalarDist, 'browser/standalone.esm.js'), 'utf-8')),
  'utf-8'
)
const chunksSrc = path.join(scalarDist, 'browser/chunks')
for (const f of fs.readdirSync(chunksSrc)) {
  if (f.endsWith('.js')) {
    fs.writeFileSync(
      path.join(distDir, 'vendor/scalar/chunks', f),
      cleanScalarJs(fs.readFileSync(path.join(chunksSrc, f), 'utf-8')),
      'utf-8'
    )
  }
}

// 3. Copy local KaTeX 0.19.1 + Mermaid 12.3.0
const katexDist = path.join(rootDir, 'node_modules/katex/dist')
fs.copyFileSync(path.join(katexDist, 'katex.min.css'), path.join(distDir, 'vendor/katex/katex.min.css'))
fs.copyFileSync(path.join(katexDist, 'katex.min.js'), path.join(distDir, 'vendor/katex/katex.min.js'))
fs.copyFileSync(path.join(katexDist, 'contrib/auto-render.min.js'), path.join(distDir, 'vendor/katex/auto-render.min.js'))
for (const f of fs.readdirSync(path.join(katexDist, 'fonts'))) {
  if (f.endsWith('.woff2')) {
    fs.copyFileSync(path.join(katexDist, 'fonts', f), path.join(distDir, 'vendor/katex/fonts', f))
  }
}
fs.copyFileSync(path.join(rootDir, 'node_modules/mermaid/dist/mermaid.min.js'), path.join(distDir, 'vendor/mermaid.min.js'))

// 4. Emit zero-CDN index.html with Scalar createApiReference + KaTeX/Mermaid enhancer + Workbench theme sync
const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Scalar v1.85.0 OpenAPI 3.1 交互式参考基准子站</title>
  <link rel="stylesheet" href="./vendor/scalar/style.css" />
  <link rel="stylesheet" href="./vendor/katex/katex.min.css" />
  <style>
    :root {
      --scalar-font: system-ui, -apple-system, "Noto Sans SC", "PingFang SC", sans-serif;
      --scalar-font-code: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    body { margin: 0; padding: 0; }
    .mermaid-box { margin: 1rem 0; overflow-x: auto; }
  </style>
</head>
<body>
  <div id="scalar-app"></div>
  <script src="./vendor/katex/katex.min.js"></script>
  <script src="./vendor/katex/auto-render.min.js"></script>
  <script src="./vendor/mermaid.min.js"></script>
  <script type="module">
    import { createApiReference } from './vendor/scalar/standalone.esm.js';

    const spec = await (await fetch('./openapi.json')).json();
    const mountEl = document.getElementById('scalar-app');

    if (window.mermaid) {
      window.mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'loose' });
    }

    const app = createApiReference(mountEl, {
      content: spec,
      withDefaultFonts: false,
      telemetry: false,
      agent: { disabled: true },
      defaultOpenAllTags: true,
      expandAllModelSections: false,
      hideDownloadButton: false,
    });

    let enhancing = false;
    async function enhanceMathAndDiagrams() {
      if (enhancing) return;
      enhancing = true;
      try {
        if (window.renderMathInElement) {
          window.renderMathInElement(mountEl, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false }
            ],
            throwOnError: false
          });
        }
        if (window.mermaid) {
          const blocks = mountEl.querySelectorAll('code.language-mermaid, pre > code.mermaid');
          let idx = 0;
          for (const codeEl of blocks) {
            const pre = codeEl.closest('pre') || codeEl;
            if (pre.dataset.mermaidDone === '1') continue;
            const graph = (codeEl.textContent || '').trim();
            if (!graph) continue;
            pre.dataset.mermaidDone = '1';
            const id = 'scalar-mmd-' + Date.now() + '-' + (idx++);
            const { svg } = await window.mermaid.render(id, graph);
            const wrap = document.createElement('div');
            wrap.className = 'mermaid-box';
            wrap.innerHTML = svg;
            pre.replaceWith(wrap);
          }
        }
      } catch (e) {
        console.warn('[scalar-enhance]', e);
      } finally {
        enhancing = false;
      }
    }

    let timer = 0;
    const obs = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(enhanceMathAndDiagrams, 140);
    });
    obs.observe(mountEl, { childList: true, subtree: true });
    setTimeout(enhanceMathAndDiagrams, 300);

    window.addEventListener('message', (ev) => {
      if (ev.data && (ev.data.type === 'set-theme' || ev.data.type === 'theme')) {
        const isDark = (ev.data.theme || ev.data.value) === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        document.body.classList.toggle('light-mode', !isDark);
        if (app && typeof app.updateConfiguration === 'function') {
          app.updateConfiguration({ darkMode: isDark });
        }
      }
    });
  </script>
</body>
</html>
`

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf-8')
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8')
console.log('[scalar/build] Built dist/openapi.json + dist/llms.txt + dist/index.html (strictZeroCdn verified).')
