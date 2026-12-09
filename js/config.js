// ─────────────────────────────────────────────────────────────
//  SITE CONFIG — the only file you need for links & the form.
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  // Your Instagram handle, without the @.
  instagram: 'divyansh.khatter',

  // Your name as it appears around the site.
  name: 'Divyansh',

  // Where "Suggest me a book" submissions go:
  //   'api'       → the site's own /api/suggest (Vercel); read them at /admin.
  //                 No monthly limit. Falls back to Instagram DM if it fails.
  //   'auto'      → tries Netlify Forms; if that isn't available
  //                 (e.g. on GitHub Pages) it falls back to Formspree
  //                 (if formspreeId is set) and then to Instagram DM.
  //   'netlify'   → Netlify Forms only (host on Netlify)
  //   'formspree' → Formspree only (set formspreeId below)
  //   'dm'        → no storage: copy the suggestion & open your DMs
  formMode: 'api',

  // Optional: your Formspree form id, e.g. 'xyzabcd' from
  // https://formspree.io/f/xyzabcd — works on GitHub Pages.
  formspreeId: 'xnpvnjnb',
};

export const igProfileUrl = () => `https://www.instagram.com/${CONFIG.instagram}/`;

// ig.me/m/<handle> opens the DM chat, but only when the Instagram app can catch
// it (phones, incl. Instagram's in-app browser). Desktop browsers show "page
// isn't available", so computers get the profile (with its Message button).
export const isPhone = () =>
  /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPadOS
export const igDmUrl = () => (isPhone() ? `https://ig.me/m/${CONFIG.instagram}` : igProfileUrl());
