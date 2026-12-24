import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// `npm run build`         → dist/        (PWA for hosting, and the base for Tauri)
// `npm run build:single`  → dist-single/ (one index.html you can double-click, works from file://)
// `npm run build:android` → android/app/src/main/assets/www/ (the Android app's offline web bundle)
const ANDROID_OUT = 'android/app/src/main/assets/www';

/**
 * In the Android app there are no HTTP response headers, so the Content-Security-Policy from
 * vercel.json is injected as a <meta> tag instead (placed before every script so it covers them).
 * frame-ancestors is header-only (ignored in <meta>), so it's dropped; the app can't be framed anyway.
 */
function androidCsp() {
  const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
  const csp = vercel.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value
    .split(';').map((d) => d.trim()).filter((d) => d && !d.startsWith('frame-ancestors') && !d.startsWith('upgrade-insecure-requests')).join('; ');
  return {
    name: 'android-csp',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/\s*<link rel="manifest"[^>]*>/, '').replace(' sizes="180x180" href="./apple-touch-icon.png"', ' href="./icon-192.png"').replace('<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n  <meta http-equiv="Content-Security-Policy" content="${csp}" />\n  <meta name="referrer" content="no-referrer" />`),
    },
    closeBundle() {
      // Web-only files the app never uses (assets are local, so no service worker or 404 page).
      for (const f of ['sw.js', '404.html', '404.css', 'manifest.webmanifest', 'apple-touch-icon.png']) rmSync(resolve(ANDROID_OUT, f), { force: true });
    },
  };
}

/**
 * Website only: the Install button (src/install/). It's added here rather than in index.html or main.js,
 * so the Android app and the single-file build never contain it. It goes before main.js, so it is already
 * listening when the browser offers to install.
 */
function webInstall() {
  return {
    name: 'web-install',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => {
        const main = '<script type="module" src="./src/main.js"></script>';
        if (!html.includes(main)) throw new Error('web-install: main.js script tag not found in index.html');
        return html.replace(main, `<script type="module" src="./src/install/install.js"></script>\n  ${main}`);
      },
    },
  };
}

/** Website only: tell the service worker which files to save, and give each build its own version. */
function webServiceWorker(outDir) {
  return {
    name: 'web-service-worker',
    apply: 'build',
    closeBundle() {
      const skip = new Set(['sw.js', '404.html', '404.css']);
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
        .map((f) => resolve(f.parentPath, f.name).slice(resolve(outDir).length + 1).replaceAll('\\', '/'))
        .filter((f) => !skip.has(f)).sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(resolve(outDir, f)));
      const list = files.map((f) => (f === 'index.html' ? './' : `./${f}`));
      const sw = readFileSync(resolve(outDir, 'sw.js'), 'utf8')
        .replace('__BUILD_ID__', hash.digest('hex').slice(0, 12))
        .replace("['__BUILD_FILES__']", JSON.stringify(list));
      if (/__BUILD_/.test(sw.replace(/^\/\/.*$/gm, '')) || !list.includes('./')) throw new Error('web-service-worker: sw.js was not filled in');
      writeFileSync(resolve(outDir, 'sw.js'), sw);
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: mode === 'single' ? [viteSingleFile({ removeViteModuleLoader: true })] : mode === 'android' ? [androidCsp()] : [webInstall(), webServiceWorker('dist')],
  build: {
    outDir: mode === 'single' ? 'dist-single' : mode === 'android' ? ANDROID_OUT : 'dist',
    emptyOutDir: true,
    target: 'es2020',
    cssMinify: true,
    assetsInlineLimit: mode === 'single' ? 100_000_000 : 0,
    copyPublicDir: mode !== 'single',
  },
  // Dev server stays on localhost. Use `npm run dev -- --host` only on a network you trust.
}));
