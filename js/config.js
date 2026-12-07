// ─────────────────────────────────────────────────────────────
//  SITE CONFIG — the only file you need for links & the form.
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  // Your Instagram handle, without the @.
  instagram: 'divyansh.khatter',

  // Your name as it appears around the site.
  name: 'Divyansh',

  // Where "Suggest me a book" submissions go:
  //   'auto'      → tries Netlify Forms; if that isn't available
  //                 (e.g. on GitHub Pages) it falls back to Formspree
  //                 (if formspreeId is set) and then to Instagram DM.
  //   'netlify'   → Netlify Forms only (host on Netlify)
  //   'formspree' → Formspree only (set formspreeId below)
  //   'dm'        → no storage: copy the suggestion & open your DMs
  formMode: 'auto',

  // Optional: your Formspree form id, e.g. 'xyzabcd' from
  // https://formspree.io/f/xyzabcd — works on GitHub Pages.
  formspreeId: '',
};

// Instagram's ig.me/m/ DM links break in normal browsers ("page isn't
// available"), so "DM me" buttons open the profile, where visitors tap Message.
export const igProfileUrl = () => `https://www.instagram.com/${CONFIG.instagram}/`;
export const igDmUrl = igProfileUrl;
