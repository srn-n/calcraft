# 2026-12-24: Website can be installed as an app

Website only. No Android change and no version bump: the Android bundle is byte-for-byte the same as
before.

## What people see
- An **Install** button in the header, and a short "Keep Bouncy handy" section under the calculator
  (Calc tab only).
- **Chrome and Edge** (Windows, Mac, Android) and other Chromium browsers: the button opens the
  browser's own install window.
- **iPhone and iPad:** a small sheet with the Share, Add to Home Screen, Add steps. Inside another app
  such as Instagram, it says to open the page in Safari first.
- **Safari 17+ on Mac:** File, Add to Dock.
- **Firefox:** its own steps on Windows (143 or later) and Android. Hidden on Mac and Linux, where
  Firefox can't install websites.
- Both go away once the site is installed or running as the installed app. Safari and Firefox never
  tell a page it was installed, so their steps have an "I've installed it: hide this" link.
- On small or landscape phones, where the tabs share the header's row, only the section is shown.
  Under 380px wide the header button is just the icon.

## What changed
- **Reused:** the manifest, the 192, 512 and maskable icons, and the service worker's place and headers.
- **Manifest:** added `id` (same identity as before, so existing installs carry on), corrected the
  theme count to 29, and removed `window-controls-overlay`: the page has no layout for it, so the
  header could sit under the window buttons.
- **New icon:** `apple-touch-icon.png`, 180px with no transparency.
- **Service worker (`public/sw.js`):**
  - Saves all of the site's own files on the first visit. Before, the JS, CSS and fonts were saved only
    as they were used, so going offline after one visit could fail.
  - Nothing is added to the cache later, so no page data or typed values can end up in it.
  - The build writes the file list and a version made from the files themselves. Every deploy that
    changes something updates by itself; there is no version to bump by hand.
- **Install code:** `src/install/`, added to the web build by `vite.config.js`. `index.html` and
  `main.js` don't refer to it, which keeps it out of the Android and single-file builds.
- Security headers and `vercel.json` are unchanged. No trackers, outside scripts or new services.

## Tested
- 183 unit tests, plus Chromium with the real `vercel.json` headers: no installability or manifest
  errors, the real install window opens, Cancel and Install both work, the installed window has no
  button.
- Offline after a single visit, all fonts included. A new build replaces the old one about 3 seconds
  after the page opens. The previous live version upgrades cleanly and keeps saved data.
- Steps for each browser, using that browser's user agent in Chromium.
- The display, tabs and keys are in the same place as before from 320px phones to desktop.

## Not tested on real devices
iPhone, iPad, Mac (Safari, Chrome, Edge), Windows, Android and real Firefox.
