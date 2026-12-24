import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { manualPlatform } from '../src/install/platform.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const png = (f) => { const b = readFileSync(new URL(`../public/${f}`, import.meta.url)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), alpha: b[25] === 6 || b[25] === 4 }; };

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const CASES = [
  ['iPhone Safari', `${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, 5, 'ios'],
  ['iPhone Chrome', `${IPHONE} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`, 5, 'ios'],
  ['iPad, which says it is a Mac', `${MAC} Version/26.0 Safari/605.1.15`, 5, 'ios'],
  ['Instagram on iPhone', `${IPHONE} Mobile/22G86 Instagram 390.0.0.0 (iPhone15,2; iOS 18_6)`, 5, 'ios-in-app'],
  ['Facebook on iPhone', `${IPHONE} Mobile/22G86 [FBAN/FBIOS;FBAV/520.0]`, 5, 'ios-in-app'],
  ['an unknown app web view on iPhone', `${IPHONE} Mobile/22G86`, 5, 'ios-in-app'],
  ['Safari 26 on Mac', `${MAC} Version/26.0 Safari/605.1.15`, 0, 'mac-safari'],
  ['Safari 16 on Mac (no Add to Dock)', `${MAC} Version/16.6 Safari/605.1.15`, 0, null],
  ['Chrome on Mac (uses the install event)', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 0, null],
  ['Edge on Windows (uses the install event)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0', 0, null],
  ['Firefox 143 on Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0', 0, 'firefox-windows'],
  ['Firefox 142 on Windows (no web apps)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:142.0) Gecko/20100101 Firefox/142.0', 0, null],
  ['Firefox on Android', 'Mozilla/5.0 (Android 15; Mobile; rv:143.0) Gecko/143.0 Firefox/143.0', 5, 'firefox-android'],
  ['Firefox on Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:143.0) Gecko/20100101 Firefox/143.0', 0, null],
  ['Firefox on Linux', 'Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0', 0, null],
  ['nothing known', '', 0, null],
];

describe('install steps per browser', () => {
  it.each(CASES)('%s', (_name, ua, touchPoints, expected) => expect(manualPlatform({ ua, touchPoints })).toBe(expected));
});

describe('manifest and icons', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  it('has what browsers need to install the site', () => {
    expect(m).toMatchObject({ name: 'Bouncy Calculator', short_name: 'Bouncy', id: './', start_url: './', scope: './', display: 'standalone' });
    expect(m.theme_color).toMatch(/^#/);
    expect(m.background_color).toMatch(/^#/);
  });
  it('every icon exists at the size it claims, with 192, 512 and a maskable one', () => {
    for (const i of m.icons.filter((x) => x.type === 'image/png')) {
      const [w, h] = i.sizes.split('x').map(Number);
      expect(png(i.src.replace('./', ''))).toMatchObject({ w, h });
    }
    expect(m.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(m.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });
  it('iPhone icon is 180px with no transparency (iOS paints transparent corners black)', () => {
    expect(png('apple-touch-icon.png')).toEqual({ w: 180, h: 180, alpha: false });
    expect(read('index.html')).toContain('sizes="180x180" href="./apple-touch-icon.png"');
  });
});

describe('website only', () => {
  it('the shared page and code never load the install files', () => {
    expect(existsSync(new URL('../src/install/install.js', import.meta.url))).toBe(true);
    expect(read('index.html')).not.toMatch(/src\/install/);
    expect(read('src/main.js')).not.toMatch(/\/install\//);
  });
  it('the build adds them to the web version alone, and the Android build drops the web files', () => {
    const cfg = read('vite.config.js');
    expect(cfg).toMatch(/mode === 'android' \? \[androidCsp\(\)\] : \[webInstall\(\), webServiceWorker\('dist'\)\]/);
    expect(cfg).toMatch(/'sw\.js', '404\.html', '404\.css', 'manifest\.webmanifest', 'apple-touch-icon\.png'/);
  });
});
