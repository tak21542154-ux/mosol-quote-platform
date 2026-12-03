/* 모두의 솔루션 — 렌탈 최저가 비교 */
(function () {
  const E = window.QuoteEngine;
  const D = window.RENTAL_DATA;
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  const state = {
    packageId: 'open',
    rooms: 30,
    term: 60,
    cardRate: 0.07,
    management: 'all',
    basis: 'customer'
  };

  let currentQuotes = [];
  let selectedQuote = null;

  const els = {
    package: $('#cmpPackage'),
    rooms: $('#cmpRooms'),
    term: $('#cmpTerm'),
    card: $('#cmpCard'),
    cardOut: $('#cmpCardOut'),
    management: $('#cmpManagement'),
    basis: $('#cmpBasis'),
    kpis: $('#cmpKpis'),
    best: $('#cmpBest'),
    count: $('#cmpCount'),
    table: $('#cmpTable'),
    details: $('#cmpDetails'),
    modal: $('[data-compare-modal]'),
    backdrop: $('[data-compare-backdrop]'),
    content: $('[data-compare-content]'),
    success: $('[data-compare-success]'),
    summary: $('#cmpModalSummary'),
    form: $('[data-compare-form]')
  };

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    if (D.packages[params.get('package')]) state.packageId = params.get('package');
    if (params.get('term')) state.term = Number(params.get('term')) || state.term;
    if (params.get('rooms')) state.rooms = Math.max(10, Math.min(120, Number(params.get('rooms')) || state.rooms));
    if (params.get('card')) state.cardRate = Math.max(0, Math.min(15, Number(params.get('card')) || 0)) / 100;
    if (['all', 'visit', 'self'].indexOf(params.get('management')) !== -1) state.management = params.get('management');
    if (['customer', 'net'].indexOf(params.get('basis')) !== -1) state.basis = params.get('basis');
  }

  function writeUrl() {
    const params = new URLSearchParams();
    params.set('package', state.packageId);
    params.set('term', state.term);
    params.set('rooms', state.rooms);
    params.set('card', Math.round(state.cardRate * 100));
    params.set('management', state.management);
    params.set('basis', state.basis);
    try { history.replaceState(null, '', '?' + params.toString()); } catch (err) { /* file:// */ }
  }

  function syncControls() {
    if (els.package) els.package.value = state.packageId;
    if (els.rooms) els.rooms.value = String(state.rooms);
    if (els.term) els.term.value = String(state.term);
    if (els.card) els.card.value = String(Math.round(state.cardRate * 100));
    if (els.cardOut) els.cardOut.textContent = Math.round(state.cardRate * 100) + '%';
    if (els.management) els.management.value = state.management;
    if (els.basis) els.basis.value = state.basis;
  }

  function readControls() {
    if (els.package) state.packageId = els.package.value;
    if (els.rooms) state.rooms = Math.max(10, Math.min(120, Number(els.rooms.value) || 30));
    if (els.term) state.term = Number(els.term.value) || 60;
    if (els.card) state.cardRate = Math.max(0, Math.min(15, Number(els.card.value) || 0)) / 100;
    if (els.management) state.management = els.management.value;
    if (els.basis) state.basis = els.basis.value;
    if (els.cardOut) els.cardOut.textContent = Math.round(state.cardRate * 100) + '%';
    writeUrl();
    render();
  }

  function kpi(label, value, sub, accent) {
    return '<div class="cmp-kpi' + (accent ? ' is-accent' : '') + '">' +
      '<span>' + esc(label) + '</span>' +
      '<b>' + value + '</b>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') +
    '</div>';
  }

  function renderKpis(ranked, best) {
    if (!els.kpis || !best) return;
    const monthlyLabel = state.basis === 'net' ? '실질 월 부담' : '최저가 월 렌탈료';
    const monthlyValue = state.basis === 'net' ? best.effectiveMonthly : best.cardMonthly;
    const totalLabel = state.basis === 'net' ? '수익 반영 총액' : '고객 부담 총액';
    const totalValue = state.basis === 'net' ? best.netTco : best.customerTco;
    const avg = E.average(ranked, 'customerTco');
    const avgDiff = avg - best.customerTco;
    const savingValue = state.basis === 'net' ? best.baselineTco - best.netTco : best.savings;
    els.kpis.innerHTML = [
      kpi(monthlyLabel, E.won(monthlyValue), best.term + '개월 · VAT 포함', true),
      kpi(totalLabel, E.won(totalValue), best.term + '개월 총액'),
      kpi(state.basis === 'net' ? '수익 반영 절감' : '기준 대비 절감', E.won(savingValue), '표준 패키지 대비'),
      kpi('객실당 월', E.won(best.perRoom), '객실 수 ' + best.rooms + '실'),
      kpi('예상 페이백', E.won(best.payback), '수익 쉐어 · 별도 정산'),
      kpi('비교 견적', String(ranked.length) + '개', '최저가 자동 선택')
    ].join('');
    const bestDesc = $('.cmp-best-desc');
    if (bestDesc) {
      const diffText = avgDiff > 0 ? '평균 견적보다 ' + E.won(avgDiff) + ' 저렴합니다.' : '평균 견적과 비슷한 수준입니다.';
      const basisText = state.basis === 'net' ? '당사 수익 반영 총액' : '고객 부담 총액';
      bestDesc.textContent = diffText + ' ' + basisText + ' 기준으로 정렬했으며, 페이백은 별도 수익으로 표시합니다.';
    }
  }

  function renderBest(ranked, best) {
    if (!els.best) return;
    if (!best) {
      els.best.innerHTML = '<div><h2>조건에 맞는 견적이 없습니다.</h2><p class="cmp-best-desc">관리 방식이나 약정 조건을 바꿔 다시 비교해 주세요.</p></div>';
      return;
    }
    const priceValue = state.basis === 'net' ? best.effectiveMonthly : best.cardMonthly;
    const priceLabel = state.basis === 'net' ? '수익 반영 실질 월' : '카드 적용 월 렌탈료';
    const totalValue = state.basis === 'net' ? best.netTco : best.customerTco;
    const totalLabel = state.basis === 'net' ? '수익 반영 총액' : '고객 부담 총액';
    const basisText = state.basis === 'net' ? '당사 수익 반영 총액' : '고객 부담 총액';
    els.best.innerHTML =
      '<div>' +
        '<span class="cmp-best-kicker">AUTO-SELECTED BEST · ' + esc(best.vendorLabel) + '</span>' +
        '<h2>가장 저렴한 견적은<br><em>' + esc(best.vendorLabel) + '</em>입니다.</h2>' +
        '<p class="cmp-best-desc">' + basisText + ' 기준으로 정렬했으며, 페이백은 별도 수익으로 표시합니다.</p>' +
        '<div class="cmp-best-meta">' +
          '<span>' + esc(best.packageLabel) + '</span>' +
          '<span>' + best.rooms + '실</span>' +
          '<span>' + best.term + '개월</span>' +
          '<span>' + esc(best.managementLabel) + '</span>' +
          '<span>AS ' + best.asHours + '시간</span>' +
          '<span>설치 ' + best.installDays + '일</span>' +
        '</div>' +
      '</div>' +
      '<div class="cmp-best-price">' +
        '<span>' + priceLabel + '</span>' +
        '<b>' + E.format(priceValue) + '원</b>' +
        '<small>' + totalLabel + ' ' + E.won(totalValue) + ' / ' + best.term + '개월<br>예상 페이백 ' + E.won(best.payback) + '</small>' +
        '<button class="btn btn-dark" type="button" data-open-compare>이 견적으로 상담 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></button>' +
      '</div>';
  }

  function row(label, values, sub) {
    return '<tr><th scope="row">' + esc(label) + '</th>' + values.map(function (value) {
      return '<td>' + value + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</td>';
    }).join('') + '</tr>';
  }

  function renderTable(ranked) {
    if (!els.table) return;
    const heads = ranked.map(function (q, i) {
      return '<th scope="col">' + esc(q.vendorLabel) + (i === 0 ? '<span class="is-best-badge">최저가</span>' : '') +
        '<small>' + esc(q.managementLabel) + '</small></th>';
    }).join('');
    const values = function (fn) { return ranked.map(fn); };
    const rows = [
      row('월 정상가', values(function (q) { return E.won(q.monthly); })),
      row('카드 적용 월', values(function (q) { return E.won(q.cardMonthly); })),
      row('초기비용', values(function (q) { return E.won(q.install); }), '설치·보증금'),
      row('고객 부담 총액', values(function (q) { return E.won(q.customerTco); }), state.term + '개월'),
      row('예상 페이백', values(function (q) { return E.won(q.payback); }), '별도 수익'),
      row('실질 총액', values(function (q) { return E.won(q.netTco); }), '페이백 반영'),
      row('객실당 월', values(function (q) { return E.won(q.perRoom); })),
      row('관리 방식', values(function (q) { return esc(q.managementLabel); })),
      row('AS 응답', values(function (q) { return q.asHours + '시간'; })),
      row('설치 리드타임', values(function (q) { return q.installDays + '일'; })),
      row('유효기간', values(function (q) { return esc(q.validUntil); })),
      row('선택', values(function (q) {
        return '<button class="cmp-select" type="button" data-select-quote="' + esc(q.id) + '">선택</button>';
      }))
    ].join('');
    els.table.innerHTML = '<table class="cmp-table"><thead><tr><th scope="col">비교 항목</th>' + heads + '</tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function renderDetails(ranked) {
    if (!els.details) return;
    els.details.innerHTML = ranked.map(function (q) {
      const lines = q.items.map(function (item) {
        return '<div class="cmp-detail-line"><span>' + esc(item.label) + '</span><b>' + E.won(item.monthly) + '</b></div>';
      }).join('');
      return '<details class="cmp-detail">' +
        '<summary><span>' + esc(q.vendorLabel) + ' · ' + esc(q.packageLabel) + ' <span>' + q.rooms + '실 / ' + q.term + '개월</span></span><b>' + E.won(q.cardMonthly) + '/월</b></summary>' +
        '<div class="cmp-detail-body">' +
          '<dl>' +
            '<dt>고객 부담 총액</dt><dd>' + E.won(q.customerTco) + '</dd>' +
            '<dt>예상 페이백</dt><dd>' + E.won(q.payback) + '</dd>' +
            '<dt>실질 총액</dt><dd>' + E.won(q.netTco) + '</dd>' +
            '<dt>관리 방식</dt><dd>' + esc(q.managementLabel) + '</dd>' +
            '<dt>AS 응답</dt><dd>' + q.asHours + '시간</dd>' +
            '<dt>설치 리드타임</dt><dd>' + q.installDays + '일</dd>' +
            '<dt>커버리지</dt><dd>' + esc(q.coverage) + '</dd>' +
            '<dt>유효기간</dt><dd>' + esc(q.validUntil) + '</dd>' +
            '<dt>비고</dt><dd>' + esc(q.note) + '</dd>' +
          '</dl>' +
          '<div class="cmp-detail-lines">' + lines + '</div>' +
        '</div>' +
      '</details>';
    }).join('');
  }

  function render() {
    syncControls();
    const quotes = E.packageQuotes(state);
    const ranked = E.rank(quotes, state.basis);
    currentQuotes = ranked;
    const best = ranked[0] || null;
    if (els.count) els.count.textContent = String(ranked.length);
    renderKpis(ranked, best);
    renderBest(ranked, best);
    renderTable(ranked);
    renderDetails(ranked);
  }

  function openModal(quote) {
    selectedQuote = quote || currentQuotes[0];
    if (!els.modal || !selectedQuote) return;
    if (els.summary) {
      els.summary.innerHTML = '<b>' + esc(selectedQuote.vendorLabel) + ' · ' + E.won(selectedQuote.cardMonthly) + '/월</b>' +
        selectedQuote.packageLabel + ' · ' + selectedQuote.rooms + '실 · ' + selectedQuote.term + '개월 · ' + esc(selectedQuote.managementLabel);
    }
    if (els.content) els.content.hidden = false;
    if (els.success) els.success.classList.remove('is-on');
    els.modal.hidden = false;
    if (els.backdrop) els.backdrop.hidden = false;
    document.body.classList.add('no-scroll');
    const close = $('[data-compare-close]', els.modal);
    if (close) close.focus();
  }

  function closeModal() {
    if (els.modal) els.modal.hidden = true;
    if (els.backdrop) els.backdrop.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function bind() {
    ['package', 'term', 'management', 'basis'].forEach(function (key) {
      if (els[key]) els[key].addEventListener('change', readControls);
    });
    ['rooms', 'card'].forEach(function (key) {
      if (els[key]) els[key].addEventListener('input', readControls);
    });
    if (els.best) {
      els.best.addEventListener('click', function (event) {
        if (event.target.closest('[data-open-compare]')) openModal(currentQuotes[0]);
      });
    }
    if (els.table) {
      els.table.addEventListener('click', function (event) {
        const button = event.target.closest('[data-select-quote]');
        if (!button) return;
        const quote = currentQuotes.find(function (q) { return q.id === button.dataset.selectQuote; });
        if (quote) openModal(quote);
      });
    }
    $$('[data-compare-close]').forEach(function (button) { button.addEventListener('click', closeModal); });
    if (els.backdrop) els.backdrop.addEventListener('click', closeModal);
    if (els.form) {
      els.form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!els.form.reportValidity()) return;
        if (els.content) els.content.hidden = true;
        if (els.success) els.success.classList.add('is-on');
        els.modal.scrollTop = 0;
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });
  }

  readUrl();
  bind();
  render();
})();
