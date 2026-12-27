// One announcement strip on top of every page (src/components/SiteNotice.astro). Edit here, nothing else.
// Shown at build time only between `from` and `to` (IST), so it retires itself with the nightly rebuild.
// When UKPSC's official key comes: change that link's `s`, give a new `id` (closed strips stay closed per id), extend `to`.
export const SITE_NOTICE = {
  id: 'keys-dec-2026',
  from: '2026-12-27', to: '2027-01-10',
  head: 'आंसर की आ गई',
  // `own`: pages that already show this key, so its link is left out there
  links: [
    { t: 'लोअर PCS 2026', s: 'Set C, संभावित', href: '/answer-key/lower-pcs-2026/', own: /^\/(answer-key|exams)\/lower-pcs-2026\/$/ },
    { t: 'कनिष्ठ सहायक 2026', s: 'आयोग की कुंजी से', href: '/answer-key/uksssc-junior-assistant-answer-key-2026/', own: /^\/(answer-key\/uksssc-junior-assistant-answer-key-2026|exams\/uksssc-kanishth-sahayak-2026)\/$/ },
  ],
  // timed tests, where a stray tap would lose work, and embeds
  hideOn: [/\/mock-test-\d+\/$/, /^\/mock-test\/.+/, /^\/embed\//],
};
