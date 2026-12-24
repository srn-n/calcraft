// "Install" button in the header and the short section under the calculator. Website only: vite.config.js
// adds this file to the web build, so none of it is in the Android app or the single-file build.
//  - Chrome, Edge and other Chromium browsers: the button opens the browser's own install window.
//  - iPhone, iPad, Safari on Mac, Firefox on Windows and Android: a small sheet shows the steps.
//  - Anything else, or already installed: nothing is shown.
import './install.css';
import { $, h } from '../ui/dom.js';
import { load, save } from '../core/storage.js';
import { toast } from '../ui/toast.js';
import { manualPlatform } from './platform.js';

const root = document.documentElement;
const installedModes = ['standalone', 'window-controls-overlay', 'minimal-ui', 'fullscreen'].map((m) => matchMedia(`(display-mode: ${m})`));
const runningAsApp = () => navigator.standalone === true || installedModes.some((m) => m.matches);

let promptEvent = null; // Chromium's saved install event
let installed = load('installed', false) === true; // set by "I've installed it": those browsers never tell the page
const steps = manualPlatform({ ua: navigator.userAgent, touchPoints: navigator.maxTouchPoints });

/* ---------------- wording ---------------- */
const SVG = {
  install: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10m-4-4 4 4 4-4M5 19h14"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m-4 4 4-4 4 4M8 11H6v9h12v-9h-2"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};
const b = (text) => h('b', {}, text);
const share = () => h('span.install-inline', {}, h('span', { html: SVG.share }), b('Share'));

const GUIDES = {
  ios: {
    title: 'Add to your Home Screen',
    steps: [['Tap ', share(), '. No Share button? Tap ', b('⋯'), ' first.'], ['Scroll down and tap ', b('Add to Home Screen'), '.'], ['Tap ', b('Add'), '.']],
    note: 'Can’t see “Add to Home Screen”? Open this page in Safari and try again.',
  },
  'ios-in-app': {
    title: 'Open in Safari first',
    steps: [['Tap ', b('⋯'), ' and choose ', b('Open in Safari'), ' or ', b('Open in browser'), '.'], ['In Safari, tap ', share(), '. No Share button? Tap ', b('⋯'), ' first.'], ['Tap ', b('Add to Home Screen'), ', then ', b('Add'), '.']],
    note: 'This page is open inside another app, which can’t install it.',
  },
  'mac-safari': {
    title: 'Add to your Dock',
    steps: [['In the menu bar, click ', b('File'), '.'], ['Click ', b('Add to Dock…')], ['Click ', b('Add'), '.']],
    note: 'Needs macOS Sonoma or later.',
  },
  'firefox-windows': {
    title: 'Add to your taskbar',
    steps: [['Click the ', b('web apps'), ' icon at the right of the address bar.'], ['Click ', b('Add to taskbar'), '.']],
    note: 'Bouncy also appears in the Start menu.',
  },
  'firefox-android': {
    title: 'Add to your Home screen',
    steps: [['Tap the ', b('⋮'), ' menu.'], ['Tap ', b('Add to Home screen'), ' or ', b('Install'), '.'], ['Tap ', b('Add'), ' to confirm.']],
    note: null,
  },
};

/* ---------------- the pieces ---------------- */
const icon = () => h('span.install-icon', { html: SVG.install });
const headerBtn = h('button.icon-btn.install-btn', { type: 'button', title: 'Install Bouncy Calculator', 'aria-label': 'Install Bouncy Calculator', onclick: install },
  icon(), h('span.install-word', {}, 'Install'));
const section = h('section.install-section', { 'aria-label': 'Install' },
  h('div', {}, h('h2', {}, 'Keep Bouncy handy'), h('p', {}, 'Install it as an app. It opens in its own window and works offline.')),
  h('button.pill-btn', { type: 'button', onclick: install }, 'Install'));

let sheet = null;
if (steps) {
  const g = GUIDES[steps];
  sheet = h('dialog.sheet.install-sheet', { 'aria-label': g.title },
    h('div.sheet-grip', { 'aria-hidden': 'true' }),
    h('div.side-head', {}, h('h2', {}, g.title), h('button.icon-btn', { type: 'button', 'data-close': '', 'aria-label': 'Close', html: SVG.close })),
    h('ol.install-steps', {}, g.steps.map((parts) => h('li', {}, h('span', {}, parts)))),
    g.note && h('p.install-note', {}, g.note),
    // These browsers never tell the page it was installed, so let people say so. Not offered inside
    // another app: the choice would be saved there, not in the browser they install from.
    steps !== 'ios-in-app' && h('button.text-btn.install-done', { type: 'button', onclick: () => { installed = true; save('installed', true, 0); sheet.close(); sync(); } }, 'I’ve installed it: hide this'));
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });
}

/* ---------------- behaviour ---------------- */
async function install() {
  if (sheet) { if (!sheet.open) sheet.showModal(); return; }
  const e = promptEvent;
  if (!e) return;
  promptEvent = null; // each event opens the window once; the browser sends a new one if it's declined
  try { await e.prompt(); await e.userChoice; } catch { /* window already open */ }
  sync();
}

/** Show or hide everything. The class also keeps the phone layout steady while the page scrolls. */
function sync() {
  const show = !runningAsApp() && !installed && !!(promptEvent || steps);
  if (!show && headerBtn.contains(document.activeElement)) headerBtn.blur();
  headerBtn.hidden = section.hidden = !show;
  root.classList.toggle('can-install', show);
}

// Listening from the first script on the page, long before `load`, so the event is never missed.
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptEvent = e; sync(); });
addEventListener('appinstalled', () => { promptEvent = null; if (!runningAsApp()) toast('Bouncy is installed'); sync(); });
for (const m of installedModes) m.addEventListener?.('change', sync);

$('.top-actions').prepend(headerBtn);
$('.shell').after(section);
if (sheet) document.body.append(sheet);
sync();
