/* 모두의 솔루션 — 인라인 SVG 아이콘 */
(function () {
  const sprite = [
    '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">',
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4.5 12h14M13.5 6.5 19 12l-5.5 5.5"/></symbol>',
    '<symbol id="i-chevron" viewBox="0 0 24 24"><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/></symbol>',
    '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>',
    '<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>',
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m4.5 12.5 4.8 4.8L19.5 6.8"/></symbol>',
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>',
    '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>',
    '<symbol id="i-bed" viewBox="0 0 24 24"><path d="M3 19v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 19h18M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M3 15h18"/><path d="M7 13h3M14 13h3"/></symbol>',
    '<symbol id="i-air" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="9" r="2.6"/><path d="M9 16h6"/></symbol>',
    '<symbol id="i-tv" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17.5V21"/></symbol>',
    '<symbol id="i-wash" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M4 8h16"/><circle cx="12" cy="14" r="4"/><circle cx="7" cy="5.5" r=".7" fill="currentColor" stroke="none"/></symbol>',
    '<symbol id="i-cup" viewBox="0 0 24 24"><path d="M5 8.5h11v5.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8.5Z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v2.5M12.5 2.5V5"/></symbol>',
    '<symbol id="i-key" viewBox="0 0 24 24"><circle cx="8" cy="8" r="4"/><path d="m11 11 8 8M16 16l2.5-2.5M18.5 18.5 21 16"/></symbol>',
    '<symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.2 4h3l1.5 4-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.2 6.2 2 2 0 0 1 6.2 4Z"/></symbol>',
    '<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>',
    '<symbol id="i-print" viewBox="0 0 24 24"><path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/></symbol>',
    '<symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></symbol>',
    '<symbol id="i-building" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/></symbol>',
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V6l7-3Z"/><path d="m9 11.5 2 2 4-4"/></symbol>',
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>',
    '<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3.5c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z"/></symbol>'
  ].join('');
  window.MOSOL_ICONS = sprite;
  if (document.body) {
    document.body.insertAdjacentHTML('afterbegin', sprite);
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.insertAdjacentHTML('afterbegin', sprite);
    });
  }
})();
