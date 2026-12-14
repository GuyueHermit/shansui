#!/usr/bin/env node
// 山岁 SHANSUI build — bundles src/* into one self-contained dist/index.html.
// Runtime: zero dependencies, zero network, zero external assets.
//
//   node build.mjs                 production build
//   node build.mjs --dev           unminified, stubs missing scene/audio
//   node build.mjs --stub          force dev stubs (layout work only)
//   node build.mjs --fonts         force re-subset fonts
//   node build.mjs --out=file      custom output path
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);

const args = process.argv.slice(2);
const dev = args.includes('--dev');
const stubAll = args.includes('--stub');
const forceFonts = args.includes('--fonts');
const noMinify = dev || args.includes('--no-minify');
const outArg = args.find((a) => a.startsWith('--out='));
const outFile = path.resolve(ROOT, outArg ? outArg.slice(6) : 'dist/index.html');

const hasScene = fs.existsSync('src/scene.js');
const hasAudio = fs.existsSync('src/audio.js');
const useStubScene = stubAll || !hasScene;
const useStubAudio = stubAll || !hasAudio;

function mtime(p) {
  try { return fs.statSync(p).mtimeMs; } catch (e) { return 0; }
}

function subsetFonts() {
  const msz = 'assets/fonts/msz-subset.woff2';
  const noto = 'assets/fonts/noto-serif-subset.woff2';
  const srcFiles = fs.readdirSync('src').filter((f) => /\.(js|html|css)$/.test(f));
  const newestSrc = Math.max(...srcFiles.map((f) => mtime(path.join('src', f))));
  const stale = forceFonts || !fs.existsSync(msz) || !fs.existsSync(noto)
    || newestSrc > Math.min(mtime(msz), mtime(noto));
  if (!stale) return;
  console.log('· subsetting fonts to the characters actually used…');
  try {
    execFileSync(process.env.PYTHON || 'python', ['tools/build-fonts.py'], { stdio: 'inherit' });
  } catch (err) {
    console.warn('! font subsetting failed — falling back to system fonts:', err.message);
  }
}

function fontCss() {
  const mszPath = 'assets/fonts/msz-subset.woff2';
  const notoPath = 'assets/fonts/noto-serif-subset.woff2';
  if (!fs.existsSync(mszPath) || !fs.existsSync(notoPath)) {
    console.warn('! subset fonts missing — dist will rely on system fonts');
    return '/* fonts not embedded */';
  }
  const msz = fs.readFileSync(mszPath).toString('base64');
  const noto = fs.readFileSync(notoPath).toString('base64');
  return [
    `@font-face{font-family:"Ma Shan Zheng";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${msz}) format("woff2");}`,
    `@font-face{font-family:"Noto Serif SC";font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,${noto}) format("woff2");}`,
  ].join('\n');
}

async function main() {
  subsetFonts();

  const stubPlugin = {
    name: 'shan-sui-stub-alias',
    setup(build) {
      build.onResolve({ filter: /^\.\/(scene|audio)\.js$/ }, (a) => {
        if (a.path === './scene.js' && useStubScene) {
          return { path: path.resolve(ROOT, 'tools/dev/scene-stub.js') };
        }
        if (a.path === './audio.js' && useStubAudio) {
          return { path: path.resolve(ROOT, 'tools/dev/audio-stub.js') };
        }
        return undefined;
      });
    },
  };

  const result = await esbuild.build({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    write: false,
    minify: !noMinify,
    target: ['chrome100', 'safari15.4'],
    charset: 'utf8',
    legalComments: 'none',
    logLevel: 'warning',
    plugins: [stubPlugin],
  });
  const js = result.outputFiles[0].text;
  const safeJs = js.replace(/<\/script/gi, '<\\/script');

  let html = fs.readFileSync('src/index.html', 'utf8');
  const css = fs.readFileSync('src/styles.css', 'utf8');
  const fcss = fontCss();

  if (!html.includes('/*__FONT_CSS__*/') || !html.includes('/*__APP_CSS__*/') || !html.includes('/*__APP_JS__*/')) {
    throw new Error('src/index.html is missing one of the build placeholders');
  }
  html = html
    .replace('/*__FONT_CSS__*/', () => fcss)
    .replace('/*__APP_CSS__*/', () => css)
    .replace('/*__APP_JS__*/', () => safeJs);

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');
  // GitHub Pages serves the repo root: keep a byte-identical entry page next to
  // dist/index.html for production builds (never for stub/dev or custom --out).
  const pagesCopy = outFile === path.join(ROOT, 'dist', 'index.html') && !dev && !useStubScene && !useStubAudio;
  if (pagesCopy) fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');

  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const urls = (html.match(/https?:\/\//g) || []).filter((_, i) => true).length;
  const externalUrls = (html.match(/(?:src|href)=["']https?:\/\//g) || []).length;
  console.log('');
  console.log('  山岁 SHANSUI — build');
  console.log(`  scene   ${useStubScene ? 'DEV STUB (tools/dev/scene-stub.js)' : 'src/scene.js'}`);
  console.log(`  audio   ${useStubAudio ? 'DEV STUB (tools/dev/audio-stub.js)' : 'src/audio.js'}`);
  console.log(`  fonts   ${fcss.startsWith('/*') ? 'system fallback' : 'embedded woff2 subsets'}`);
  console.log(`  out     ${path.relative(ROOT, outFile)}  ${kb(Buffer.byteLength(html))}`);
  if (pagesCopy) console.log(`  pages   index.html  ${kb(Buffer.byteLength(html))}  (GitHub Pages entry)`);
  console.log(`  urls    ${urls} literal http(s) strings (${externalUrls} external src/href)`);
  console.log('');
  if (useStubScene || useStubAudio) {
    console.log('  note: dev stubs in use — not a deliverable build.');
  }
}

main().catch((err) => {
  console.error('build failed:', err);
  process.exit(1);
});
