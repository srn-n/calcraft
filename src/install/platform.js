// Which install steps to show, from the user agent. Only for browsers that can install a website but
// can't open an install window from a button. Chrome, Edge and other Chromium browsers aren't here:
// they fire `beforeinstallprompt` (see install.js). Pure function, so it can be tested.

// Apps that open links in their own built-in browser, where "Add to Home Screen" is missing.
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Threads|Barcelona|Messenger|WhatsApp|Snapchat|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Pinterest|Twitter|\bLine\/|MicroMessenger|GSA\//i;

const major = (ua, re) => Number(ua.match(re)?.[1] || 0);

/** @returns {'ios'|'ios-in-app'|'mac-safari'|'firefox-windows'|'firefox-android'|null} */
export function manualPlatform({ ua = '', touchPoints = 0 } = {}) {
  // iPads say they are Macs. No Mac has a touchscreen, so touch gives them away.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  if (ios) return IN_APP.test(ua) || !/Safari\//.test(ua) ? 'ios-in-app' : 'ios'; // a bare web view has no "Safari/"
  if (/Seamonkey/i.test(ua)) return null;
  const firefox = major(ua, /Firefox\/(\d+)/);
  if (firefox && /Android/.test(ua)) return 'firefox-android';
  if (firefox) return /Windows NT/.test(ua) && firefox >= 143 ? 'firefox-windows' : null; // no web apps on Mac or Linux
  // "Add to Dock" arrived in Safari 17.
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua) && major(ua, /Version\/(\d+)/) >= 17) return 'mac-safari';
  return null;
}
