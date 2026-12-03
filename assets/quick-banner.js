/* 모두의 솔루션 — 우측 상담 배너 닫기 */
(function () {
  const banner = document.querySelector('[data-quick-banner]');
  const close = document.querySelector('[data-banner-close]');
  if (!banner || !close) return;
  close.addEventListener('click', function () {
    banner.hidden = true;
  });
})();
