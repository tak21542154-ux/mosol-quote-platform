/* 모두의 솔루션 — 3단계 가견적 */
(function () {
  const C = window.SolutionCalc;
  const D = window.SOLUTION_DATA;
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  const ui = { step: 1, activeRoom: null, editing: false, openCat: null };
  let state = loadState();
  let toastTimer = null;

  /* ── header ─────────────────────────────────────────── */
  const siteHeader = $('[data-header]');
  if (siteHeader) {
    const onScroll = function () { siteHeader.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  const menuButton = $('.menu-toggle');
  const nav = $('#nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      const icon = menuButton.querySelector('use');
      if (icon) icon.setAttribute('href', open ? '#i-close' : '#i-menu');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.tagName !== 'A') return;
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', '메뉴 열기');
      const icon = menuButton.querySelector('use');
      if (icon) icon.setAttribute('href', '#i-menu');
    });
  }

  const roomConfigEl = $('[data-room-config]');
  const tabsEl = $('[data-room-tabs]');
  const bundleEl = $('[data-bundle]');
  const qCatsEl = $('[data-q-cats]');
  const qRoomsEl = $('[data-q-room-list]');
  const qRateEl = $('#qRate');
  const qForm = $('[data-q-form]');
  const qSuccess = $('[data-q-success]');

  function loadState() {
    let base = C.defaultState();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('mosol.quote.v2') || 'null'); } catch (err) { saved = null; }
    if (saved) base = C.normalizeState(saved);

    const params = new URLSearchParams(window.location.search);
    let shared = params.get('state');
    if (!shared && window.location.hash) {
      const hash = window.location.hash.replace(/^#/, '');
      const hashParams = new URLSearchParams(hash);
      shared = hashParams.get('state');
      if (!shared && hash.charAt(0) === '{') {
        try { shared = decodeURIComponent(hash); } catch (err) { shared = null; }
      }
    }
    if (shared) {
      try { base = C.normalizeState(JSON.parse(shared)); } catch (err) { /* ignore malformed state */ }
    }

    const preset = params.get('preset');
    if (preset) {
      base = C.defaultState();
      const counts = {
        '30': { r10: 10, r8: 10, r5: 10, rs: 0 },
        '20': { r10: 8, r8: 6, r5: 6, rs: 0 },
        '50': { r10: 20, r8: 20, r5: 10, rs: 0 },
        room10: { r10: 10, r8: 0, r5: 0, rs: 0 },
        room8: { r10: 0, r8: 10, r5: 0, rs: 0 },
        room5: { r10: 0, r8: 0, r5: 10, rs: 0 },
        suite: { r10: 0, r8: 0, r5: 0, rs: 2 }
      }[preset];
      if (counts) {
        base.rooms.forEach(function (room) {
          if (room.kind === 'common') room.count = 0;
          else room.count = counts[room.id] || 0;
        });
      }
      if (preset === 'common') {
        base.rooms.forEach(function (room) {
          room.count = room.id === 'c_lobby' || room.id === 'c_dining' ? 1 : 0;
        });
      }
      try {
        const clean = new URL(window.location.href);
        clean.searchParams.delete('preset');
        window.history.replaceState({}, '', clean);
      } catch (err) { /* history unavailable */ }
    }
    return base;
  }

  function save() {
    try { localStorage.setItem('mosol.quote.v2', JSON.stringify(state)); } catch (err) { /* storage unavailable */ }
  }

  function ensureActive() {
    const current = state.rooms.find(function (r) { return r.id === ui.activeRoom && r.count > 0; });
    if (current) return;
    const first = state.rooms.find(function (r) { return r.count > 0; });
    ui.activeRoom = first ? first.id : (state.rooms[0] && state.rooms[0].id);
  }

  function render() {
    ensureActive();
    renderProgress();
    renderRoomConfig();
    renderTabs();
    renderBundle();
    renderQuote();
    renderAside();
    renderMobile();
    renderBudget();
    save();
  }

  function renderProgress() {
    $$('.progress-step').forEach(function (button) {
      const step = Number(button.dataset.goto);
      button.classList.toggle('is-active', step === ui.step);
      button.classList.toggle('is-done', step < ui.step);
      if (step === ui.step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    $$('.q-step').forEach(function (panel) {
      panel.hidden = Number(panel.dataset.stepPanel) !== ui.step;
    });
  }

  function renderRoomConfig() {
    if (!roomConfigEl) return;
    const rooms = state.rooms.filter(function (r) { return r.kind !== 'common'; });
    roomConfigEl.innerHTML = rooms.map(function (room) {
      const calc = C.calcRoom(room, state.configs[room.id], state.rate);
      const monthly = room.count ? calc.total * room.count : 0;
      const pyeongField = '<label class="room-pyeong">평형 <input type="number" min="1" max="100" inputmode="numeric" value="' + room.pyeong + '" data-pyeong="' + room.id + '" aria-label="' + room.label + ' 평형"></label>';
      return '' +
        '<div class="room-row" data-room="' + room.id + '">' +
          '<div class="room-name"><b>' + room.label + '</b><span>' + room.grade + (room.fixed ? '' : ' · 직접 입력') + '</span></div>' +
          pyeongField +
          '<div class="stepper">' +
            '<button type="button" data-count="-1" aria-label="' + room.label + ' 실수 줄이기">−</button>' +
            '<b>' + room.count + '</b>' +
            '<button type="button" data-count="1" aria-label="' + room.label + ' 실수 늘리기">+</button>' +
          '</div>' +
          '<div class="room-price"><b>' + C.won(monthly) + '</b><span>' + (room.count ? '월 · ' + room.count + '실' : '객실 없음') + '</span><em>할인 ' + C.won(calc.cardTotal * room.count) + '</em></div>' +
          (room.fixed ? '<span class="room-lock">고정</span>' : '<button class="room-remove" type="button" data-remove-room="' + room.id + '" aria-label="' + room.label + ' 삭제">×</button>') +
        '</div>';
    }).join('');

    const commonEl = $('[data-common-config]');
    const commons = state.rooms.filter(function (r) { return r.kind === 'common' && r.count > 0; });
    if (commonEl) {
      commonEl.innerHTML = commons.length ? commons.map(function (room) {
        const calc = C.calcRoom(room, state.configs[room.id], state.rate);
        const monthly = room.count ? calc.total * room.count : 0;
        return '' +
          '<div class="common-row" data-room="' + room.id + '">' +
            '<div class="room-name"><b>' + room.label + '</b><span>공용시설</span></div>' +
            '<label class="room-pyeong">평형 <input type="number" min="1" max="200" inputmode="numeric" value="' + room.pyeong + '" data-pyeong="' + room.id + '" aria-label="' + room.label + ' 평형"></label>' +
            '<div class="stepper">' +
              '<button type="button" data-count="-1" aria-label="' + room.label + ' 곳 줄이기">−</button>' +
              '<b>' + room.count + '</b>' +
              '<button type="button" data-count="1" aria-label="' + room.label + ' 곳 늘리기">+</button>' +
            '</div>' +
            '<div class="room-price"><b>' + C.won(monthly) + '</b><span>' + (room.count ? '월 · ' + room.count + '곳' : '미선택') + '</span></div>' +
            '<button class="room-remove" type="button" data-remove-common="' + room.id + '" aria-label="' + room.label + ' 삭제">×</button>' +
          '</div>';
      }).join('') : '<p class="common-empty">공용시설을 추가하면 로비·커뮤니티·스파의 가전을 따로 견적합니다.</p>';
    }
    const templateEl = $('[data-common-template]');
    if (templateEl) {
      templateEl.innerHTML = D.commonTemplates.map(function (t) {
        return '<option value="' + t.id + '">' + t.label + ' · ' + t.pyeong + '평 기준</option>';
      }).join('');
    }
    const totalEl = $('[data-total-rooms]');
    if (totalEl) totalEl.textContent = C.buildQuote(state).totalRooms;
    const commonTotal = $('[data-common-total]');
    const quoteNow = C.buildQuote(state);
    if (commonTotal) commonTotal.textContent = quoteNow.commonCount;
  }

  function renderTabs() {
    if (!tabsEl) return;
    const rooms = state.rooms.filter(function (r) { return r.count > 0; });
    tabsEl.innerHTML = rooms.map(function (room) {
      const active = room.id === ui.activeRoom ? ' is-active' : '';
      return '<button type="button" role="tab" aria-selected="' + (room.id === ui.activeRoom) +
        '" class="' + active.trim() + (room.kind === 'common' ? ' is-common' : '') + '" data-room-tab="' + room.id + '">' +
        (room.kind === 'common' ? '공용 · ' : '') + room.label +
        '<b>' + room.count + '</b></button>';
    }).join('');
  }

  function renderBundle() {
    if (!bundleEl) return;
    const room = state.rooms.find(function (r) { return r.id === ui.activeRoom; });
    if (!room || room.count <= 0) {
      bundleEl.innerHTML = '<div class="bundle-empty"><b>객실 수를 먼저 입력해주세요.</b><span>1단계에서 객실 타입별 실수를 입력하면 추천 구성이 나타납니다.</span></div>';
      return;
    }

    const cfg = state.configs[room.id] || C.recommendConfig(room.pyeong, room.kind);
    const calc = C.calcRoom(room, cfg, state.rate);
    const isCommon = room.kind === 'common';
    const baseRoom = D.rooms.find(function (r) { return r.id === room.id; });
    const baseCommon = D.commonTemplates.find(function (t) { return 'c_' + t.id === room.id || t.id === room.templateId; });
    let defaultCfg;
    if (baseRoom && baseRoom.config) defaultCfg = C.clone(baseRoom.config);
    else if (baseCommon && baseCommon.config) defaultCfg = C.clone(baseCommon.config);
    else defaultCfg = C.recommendConfig(room.pyeong, room.kind);
    if (baseCommon && baseCommon.tv !== undefined) defaultCfg.tv = baseCommon.tv ? C.clone(baseCommon.tv) : null;
    defaultCfg = C.normalizeConfig(defaultCfg, room);
    const customized = JSON.stringify(cfg) !== JSON.stringify(defaultCfg);
    const openCat = ui.openCat;
    const categories = [
      { id: 'tv', label: 'TV' },
      { id: 'purifier', label: '정수기' },
      { id: 'air', label: '공기청정기' },
      { id: 'aircon', label: '에어컨' }
    ];
    categories.push({ id: 'network', label: '통신·인터넷' });
    if (!isCommon) categories.push({ id: 'bidet', label: '비데' });
    categories.push({ id: 'massage', label: '안마의자' });
    categories.push({ id: 'lighting', label: '조명' });
    categories.push({ id: 'speaker', label: '스피커' });
    categories.push({ id: 'refrigerator', label: '냉장고·미니바' });
    categories.push({ id: 'laundry', label: '세탁기·건조기' });
    categories.push({ id: 'styler', label: '의류관리기' });
    categories.push({ id: 'cleaner', label: '청소기' });
    categories.push({ id: 'climate', label: '제습·가습' });
    categories.push({ id: 'kitchen', label: '주방가전' });
    categories.push({ id: 'extras', label: '추가 상품' });
    const activeCat = openCat && categories.some(function (c) { return c.id === openCat; }) ? openCat : null;
    const slots = ['tv', 'purifier', 'air', 'aircon'].concat(isCommon ? ['refrigerator', 'laundry', 'cleaner', 'climate', 'kitchen'] : ['bidet']).concat(['lighting', 'speaker', 'massage']);
    const unitLabel = isCommon ? '곳' : '실';
    const configTag = activeCat ? '구성 편집' : (customized ? '수정한 구성' : (isCommon ? '공용 추천' : '추천 패키지'));

    bundleEl.innerHTML = '' +
      '<div class="bundle-head">' +
        '<div>' +
          '<span class="tag">' + configTag + '</span>' +
          '<h2>' + room.label + (isCommon ? ' 공용시설' : ' · ' + room.grade) + '</h2>' +
          '<p>' + room.count + unitLabel + ' · 1' + unitLabel + ' ' + C.won(calc.total) +
            ' · 할인 ' + C.won(calc.cardTotal) + ' · 월 ' + C.won(calc.total * room.count) +
            (calc.pending ? ' · 상담 ' + calc.pending + '건' : '') + '</p>' +
        '</div>' +
        '<button class="btn btn-sm btn-ghost" type="button" data-edit>' + (activeCat ? '선택 닫기' : '구성 선택하기') + '</button>' +
      '</div>' +
      '<div class="package-panel">' +
        '<div class="package-head"><div><b>' + room.label + ' 추천 패키지</b><span>' +
          (isCommon ? '공용 공간에 필요한 가전만 모았습니다.' : 'TV · 에어컨 · 공기청정기 · 정수기 · 비데 등 가전과 통신·인터넷을 평형에 맞춰 묶었습니다.') +
        '</span></div><span class="package-tag">' + (customized ? '일부 변경' : '추천 구성') + '</span></div>' +
        '<div class="package-grid">' +
          slots.map(function (slot) { return packageCard(room, cfg, slot); }).join('') +
          networkPackageCard(cfg) +
        '</div>' +
      '</div>' +
      '<div class="cat-tabs" role="tablist" aria-label="상품 카테고리">' +
        categories.map(function (cat) {
          const selected = cat.id === activeCat ? ' is-active' : '';
          return '<button type="button" role="tab" aria-selected="' + (cat.id === activeCat) + '" class="' + selected.trim() + '" data-cat-open="' + cat.id + '">' + cat.label + '</button>';
        }).join('') +
      '</div>' +
      (activeCat ? categoryPicker(room, cfg, activeCat) : '') +
      extrasBlock(cfg) +
      '<div class="bundle-total"><span>' + room.label + ' 1' + unitLabel + ' 월 비용' + (calc.pending ? ' · 상담 ' + calc.pending + '건 별도' : '') + '</span><b>' + C.won(calc.total) + '</b></div>' +
      '<button class="btn btn-ghost btn-block apply-all" type="button" data-apply-all>' + (isCommon ? '공용시설 구성 전체 적용' : '서비스·추가 품목을 모든 객실에 적용') + '</button>';
  }

  function packageCard(room, cfg, slot) {
    const sel = slot === 'tv' ? cfg.tv : cfg.rental[slot];
    const p = sel ? C.product(sel.id) : null;
    const o = p ? C.option(p, sel.opt) : null;
    const pending = !o || typeof o.price !== 'number';
    return '<div class="package-card' + (p ? '' : ' is-empty') + '">' +
      '<button class="package-card-main" type="button" data-cat-open="' + slot + '">' +
        '<span class="pkg-label">' + D.slots[slot].label + '</span>' +
        '<b>' + (p ? p.name : '미선택') + '</b>' +
        '<span class="pkg-meta">' + (p ? p.tag + ' · ' + o.label : '구성 변경에서 추가') + '</span>' +
        '<em>' + (p ? (pending ? '상담 견적' : C.won(o.price)) : '—') + '</em>' +
        '<i>' + (p ? '변경' : '추가') + '</i>' +
      '</button>' +
      (p ? '<button class="package-remove" type="button" data-remove-slot="' + slot + '" aria-label="' + esc(D.slots[slot].label) + ' 상품 빼기">×</button>' : '') +
    '</div>';
  }

  function networkPackageCard(cfg) {
    if (!cfg.services.network) {
      return '<div class="package-card is-empty">' +
        '<button class="package-card-main" type="button" data-cat-open="network">' +
          '<span class="pkg-label">통신·인터넷</span><b>미선택</b><span class="pkg-meta">LG · SK · KT 비교</span><em>—</em><i>추가</i>' +
        '</button>' +
      '</div>';
    }
    const net = C.networkSelection(cfg);
    const parts = [net.plan].concat(net.addons);
    const pending = parts.some(function (x) { return typeof x.price !== 'number'; });
    return '<div class="package-card">' +
      '<button class="package-card-main" type="button" data-cat-open="network">' +
        '<span class="pkg-label">통신·인터넷</span>' +
        '<b>' + net.carrier.name + ' ' + net.plan.name + '</b>' +
        '<span class="pkg-meta">' + (net.addons.length ? net.addons.map(function (a) { return a.name; }).join(' · ') : net.carrier.note) + '</span>' +
        '<em>' + (pending ? '상담 견적' : C.won(parts.reduce(function (s, x) { return s + x.price; }, 0))) + '</em>' +
        '<i>변경</i>' +
      '</button>' +
      '<button class="package-remove" type="button" data-network-off aria-label="통신·인터넷 빼기">×</button>' +
    '</div>';
  }

  function categoryPicker(room, cfg, cat) {
    if (cat === 'network') return networkPicker(cfg);
    if (cat === 'services') return servicesPicker(room, cfg);
    if (cat === 'extras') return extrasPicker(cfg);
    return productPicker(cfg, cat);
  }

  function pickerHead(title, desc) {
    return '<div class="picker-head"><div><b>' + title + '</b><span>' + desc + '</span></div><button class="picker-close" type="button" data-cat-close aria-label="선택 닫기">×</button></div>';
  }

  function productPicker(cfg, slot) {
    const list = C.productsFor(slot);
    const selected = slot === 'tv' ? cfg.tv : cfg.rental[slot];
    return '<div class="cat-picker">' +
      pickerHead(D.slots[slot].label + ' 구성 선택', '모델과 관리 조건을 직접 고르세요. 단가 미확정 모델은 상담 견적으로 표시됩니다.') +
      '<div class="choice-grid">' + list.map(function (p) { return choiceCard(cfg, slot, p, selected); }).join('') + '</div>' +
      '<button class="btn btn-ghost btn-sm clear-slot" type="button" data-remove-slot="' + slot + '">이 항목 사용 안 함</button>' +
    '</div>';
  }

  function choiceCard(cfg, slot, p, selected) {
    const isSelected = selected && selected.id === p.id;
    const shortLabel = p.catLabel.length <= 3 ? p.catLabel : p.catLabel.slice(0, 2);
    const image = p.image ? '<img src="' + p.image + '" alt="' + p.name + '">' : '<span class="choice-noimg" aria-hidden="true">' + shortLabel + '</span>';
    const options = p.options.map(function (o) {
      const on = isSelected && selected.opt === o.key;
      return '<button type="button" class="choice-option' + (on ? ' is-selected' : '') + '" data-pick-product="' + p.id + '" data-pick-slot="' + slot + '" data-pick-option="' + o.key + '">' +
        '<span>' + o.label + '</span><b>' + C.priceText(o.price) + '</b>' +
      '</button>';
    }).join('');
    return '<div class="choice-card' + (isSelected ? ' is-selected' : '') + '">' +
      '<div class="choice-top">' + image + '<div class="choice-info"><b>' + p.name + '</b><span>' + p.tier + ' · ' + p.tag + '</span>' + (p.promo ? '<em class="choice-promo">0원 특별할인</em>' : '') + '<p>' + p.desc + '</p></div></div>' +
      '<p class="choice-spec">' + p.spec + '</p>' +
      '<div class="choice-options">' + options + '</div>' +
      '<div class="choice-foot"><span>' + (p.source === 'coway' ? '모두의 솔루션 특별 단가' : '기획 예시 · 상담 확정') + '</span>' +
        (isSelected ? '<button type="button" data-remove-slot="' + slot + '">선택 해제</button>' : '') + '</div>' +
    '</div>';
  }

  function networkPicker(cfg) {
    const net = cfg.network || { carrier: 'lg', plan: 'lg500', addons: [] };
    const carrier = D.carriers.find(function (c) { return c.id === net.carrier; }) || D.carriers[0];
    const plan = carrier.plans.find(function (p) { return p.id === net.plan; }) || carrier.plans[0];
    const enabled = !!cfg.services.network;
    return '<div class="cat-picker network-picker">' +
      pickerHead('통신·인터넷 선택', '통신사별 지원 서비스와 요금제를 비교합니다. SK·KT는 상담 후 단가를 확정합니다.') +
      '<div class="carrier-tabs">' + D.carriers.map(function (c) {
        return '<button type="button" class="' + (c.id === carrier.id ? 'is-active' : '') + '" data-carrier="' + c.id + '">' + c.name + '<span>' + c.note + '</span></button>';
      }).join('') + '</div>' +
      '<div class="network-plans">' + carrier.plans.map(function (p) {
        return '<button type="button" class="network-plan' + (p.id === plan.id && enabled ? ' is-selected' : '') + '" data-plan="' + p.id + '">' +
          '<b>' + p.name + '</b><span>' + p.desc + '</span><em>' + C.priceText(p.price) + '</em>' +
        '</button>';
      }).join('') + '</div>' +
      (carrier.support ? '<p class="network-support">' + carrier.support + '</p>' : '') +
      '<div class="network-addons"><b>지원 서비스</b>' + carrier.addons.map(function (a) {
        const on = (net.addons || []).indexOf(a.id) !== -1;
        return '<label class="network-addon"><input type="checkbox" data-addon="' + a.id + '"' + (on ? ' checked' : '') + '><span>' + a.name + '<small>' + a.desc + '</small></span><em>' + C.priceText(a.price) + '</em></label>';
      }).join('') + '</div>' +
      '<div class="picker-actions"><button class="btn btn-primary btn-sm" type="button" data-network-on>' + (enabled ? '통신 구성 적용' : '통신 포함하기') + '</button>' +
        (enabled ? '<button class="btn btn-ghost btn-sm" type="button" data-network-off>통신 제외</button>' : '') + '</div>' +
    '</div>';
  }

  function servicesPicker(room, cfg) {
    return '<div class="cat-picker">' +
      pickerHead('서비스 선택', '린넨·세탁·조식은 객실 운영 방식에 맞춰 켜고 끌 수 있습니다.') +
      '<div class="service-list">' + D.services.filter(function (s) { return s.id !== 'network' && s.id !== 'fnb'; }).map(function (service) {
        return serviceRow(room, cfg, service);
      }).join('') + '</div>' +
    '</div>';
  }

  function extrasPicker(cfg) {
    const selected = Array.isArray(cfg.extras) ? cfg.extras : [];
    return '<div class="cat-picker">' +
      pickerHead('추가 상품', '설치 환경과 단가를 확인한 뒤 별도로 제안하는 품목입니다.') +
      '<div class="extra-grid">' + D.extras.map(function (extra) {
        const on = selected.indexOf(extra.id) !== -1;
        return '<label class="extra-chip' + (on ? ' is-selected' : '') + '"><input type="checkbox" data-extra="' + extra.id + '"' + (on ? ' checked' : '') + '><span>' + extra.name + '</span><small>' + extra.note + '</small></label>';
      }).join('') + '</div>' +
    '</div>';
  }

  function extrasBlock(cfg) {
    const selected = Array.isArray(cfg.extras) ? cfg.extras : [];
    return '<div class="extras-block">' +
      '<div class="extras-head"><div><b>추가 상품</b><span>단가 확인 후 별도 견적</span></div><button type="button" class="btn btn-ghost btn-sm" data-cat-open="extras">+ 추가</button></div>' +
      (selected.length ? '<div class="extra-summary">' + D.extras.filter(function (x) { return selected.indexOf(x.id) !== -1; }).map(function (x) {
        return '<span class="extra-pill">' + x.name + '<button type="button" data-remove-extra="' + x.id + '" aria-label="' + x.name + ' 삭제">×</button></span>';
      }).join('') + '</div>' : '<p class="extra-empty">에어드레서·키오스크·CCTV 등 필요한 품목을 추가할 수 있습니다.</p>') +
    '</div>';
  }

  function serviceRow(room, cfg, service) {
    const on = !!cfg.services[service.id];
    const price = C.servicePrice(service.id, room.pyeong);
    const eligible = service.cardEligible !== false;
    const card = C.cardPrice(price, eligible, state.rate);
    return '<div class="service-row">' +
      '<div class="service-info"><svg class="ico" aria-hidden="true"><use href="#' + service.ico + '"></use></svg><div><b>' + service.name + '</b><span>' + service.desc + '</span></div></div>' +
      '<span class="service-price">' + C.won(price) + '<em>' + (eligible ? '할인 ' + C.won(card) : '할인 제외') + '</em></span>' +
      '<label class="switch"><input type="checkbox" data-service="' + service.id + '"' + (on ? ' checked' : '') + ' aria-label="' + service.name + ' 포함"><i></i></label>' +
    '</div>';
  }

  function renderBudget() {
    const quote = C.buildQuote(state);
    const input = $('[data-budget]');
    if (input && document.activeElement !== input) input.value = state.budget ? Number(state.budget).toLocaleString('ko-KR') : '';
    const summary = $('[data-budget-summary]');
    if (!summary) return;
    const budget = Number(state.budget) || 0;
    if (!budget) { summary.hidden = true; return; }
    summary.hidden = false;
    const spend = quote.card;
    const diff = budget - spend;
    const over = diff < 0;
    const percent = Math.max(0, Math.min(100, Math.round(spend / budget * 100)));
    setText('[data-a-budget]', C.won(budget));
    const bar = $('[data-a-budget-bar]');
    if (bar) {
      bar.style.width = percent + '%';
      bar.classList.toggle('is-over', over);
    }
    const status = $('[data-a-budget-status]');
    if (status) {
      status.classList.toggle('is-over', over);
      status.textContent = over ? '예산 초과 ' + C.won(-diff) : '예산 내 ' + C.won(diff) + ' 여유';
    }
  }

  function cheapestFrom(products) {
    let best = null;
    products.forEach(function (p) {
      p.options.forEach(function (o) {
        if (typeof o.price !== 'number') return;
        if (!best || o.price < best.price) best = { id: p.id, opt: o.key, price: o.price };
      });
    });
    return best;
  }

  function cheapestOption(slot) {
    return cheapestFrom(C.productsFor(slot));
  }

  function budgetOption(room, slot) {
    if (slot === 'tv') {
      const options = C.tvOptions(room, state.rate).map(function (item) {
        return Object.assign({ id: item.product.id, opt: item.option.key, price: item.option.price }, {});
      }).filter(function (x) { return typeof x.price === 'number'; });
      if (options.length) return options.sort(function (a, b) { return a.price - b.price; })[0];
    }
    if (slot === 'air') {
      const products = C.productsFor('air').filter(function (p) {
        const match = String(p.tag || '').match(/\d+/);
        return !match || Number(match[0]) >= room.pyeong;
      });
      const best = cheapestFrom(products);
      if (best) return best;
    }
    return cheapestOption(slot);
  }

  function fitBudget() {
    const budget = Number(state.budget) || 0;
    if (!budget) { toast('월 예산을 먼저 입력해주세요.'); return; }
    state.fnb = false;
    state.rooms.forEach(function (room) {
      const cfg = state.configs[room.id];
      if (!cfg) return;
      cfg.extras = [];
      cfg.services.fnb = false;
      ['massage', 'lighting', 'speaker'].forEach(function (slot) { cfg.rental[slot] = null; });
      if (cfg.network) cfg.network.addons = [];
    });
    let quote = C.buildQuote(state);
    if (quote.card <= budget) {
      render();
      toast('이미 예산 내 구성입니다.');
      return;
    }
    ['bidet', 'air', 'aircon', 'purifier', 'tv'].forEach(function (slot) {
      if (quote.card <= budget) return;
      state.rooms.forEach(function (room) {
        if (quote.card <= budget) return;
        const cfg = state.configs[room.id];
        if (!cfg) return;
        const current = slot === 'tv' ? cfg.tv : cfg.rental[slot];
        if (!current) return;
        const best = budgetOption(room, slot);
        if (!best) return;
        const product = C.product(current.id);
        const option = product ? C.option(product, current.opt) : null;
        if (option && typeof option.price === 'number' && option.price <= best.price) return;
        if (slot === 'tv') cfg.tv = { id: best.id, opt: best.opt };
        else cfg.rental[slot] = { id: best.id, opt: best.opt };
        quote = C.buildQuote(state);
      });
    });
    if (quote.card > budget) {
      ['tv', 'air'].forEach(function (slot) {
        state.rooms.forEach(function (room) {
          const cfg = state.configs[room.id];
          if (!cfg) return;
          const current = slot === 'tv' ? cfg.tv : cfg.rental[slot];
          if (!current) return;
          const best = cheapestOption(slot);
          if (!best) return;
          if (slot === 'tv') cfg.tv = { id: best.id, opt: best.opt };
          else cfg.rental[slot] = { id: best.id, opt: best.opt };
        });
      });
      quote = C.buildQuote(state);
    }
    if (quote.card > budget) {
      state.rooms.forEach(function (room) {
        const cfg = state.configs[room.id];
        if (cfg && cfg.services.network) cfg.network = { carrier: 'lg', plan: 'lg500', addons: [] };
      });
      quote = C.buildQuote(state);
    }
    render();
    if (quote.card > budget) toast('예산 내 최저 구성으로 조정했지만 ' + C.won(quote.card - budget) + ' 초과합니다. 상담이 필요합니다.');
    else toast('예산에 맞춰 추천 구성을 조정했습니다.');
  }

  function renderQuote() {
    const quote = C.buildQuote(state);
    setText('[data-q-normal]', C.won(quote.normal));
    setText('[data-q-card]', C.won(quote.card));
    setText('[data-q-card-label]', '모두의 할인가 · ' + Math.round(quote.rate * 100) + '%');
    setText('[data-q-save]', C.won(quote.save) + ' 절감');
    setText('[data-q-save-annual]', '월 ' + C.won(quote.save) + ' × 12개월 = 연 ' + C.won(quote.save * 12) + ' 절감');
    setText('[data-q-rate]', Math.round(quote.rate * 100) + '%');
    setText('[data-q-total-rooms]', quote.totalRooms);
    setText('[data-q-common]', quote.commonCount);
    setText('[data-q-rooms-label]', quote.totalRooms + '실 합계');
    const pendingEl = $('[data-q-pending]');
    if (pendingEl) {
      pendingEl.hidden = quote.pending === 0;
      pendingEl.textContent = quote.pending ? '상담 견적 ' + quote.pending + '건은 월 합계에 포함되지 않았습니다. 단가 미확정 가전은 상담에서 확정합니다.' : '';
    }
    if (qRateEl) qRateEl.value = String(Math.round(quote.rate * 100));

    if (qCatsEl) {
      const order = ['rental', 'tv', 'aircon', 'lighting', 'speaker', 'network'];
      const rows = order.filter(function (cat) { return quote.cats[cat] > 0; }).map(function (cat) {
        const meta = D.categoryMeta[cat];
        return '<div class="q-cat-row">' +
          '<div class="q-cat-name"><b>' + meta.name + '</b><span>' + catDetail(cat, quote) + '</span></div>' +
          '<div class="q-cat-amount"><span>정상가</span><b>' + C.won(quote.cats[cat]) + '</b></div>' +
          '<div class="q-cat-amount"><span>모두의 할인가</span><b>' + C.won(quote.catsCard[cat] || quote.cats[cat]) + '</b></div>' +
        '</div>';
      });
      qCatsEl.innerHTML =
        '<div class="q-cat-head"><span>항목</span><span>정상가</span><span>모두의 할인가</span></div>' +
        (rows.length ? rows.join('') : '<div class="q-cat-empty">객실 수를 입력하면 비용이 계산됩니다.</div>') +
        '<div class="q-cat-total"><span>월 합계</span><b>' + C.won(quote.normal) + '</b><b>' + C.won(quote.card) + '</b></div>';
    }

    const extrasPanel = $('[data-extras-panel]');
    const extrasList = $('[data-extras-list]');
    if (extrasPanel && extrasList) {
      const counts = {};
      quote.rows.forEach(function (row) {
        (Array.isArray(row.config.extras) ? row.config.extras : []).forEach(function (id) {
          counts[id] = (counts[id] || 0) + row.count;
        });
      });
      const selected = D.extras.filter(function (extra) { return counts[extra.id]; });
      extrasPanel.hidden = selected.length === 0;
      extrasList.innerHTML = selected.map(function (extra) {
        return '<span class="extra-pill">' + extra.name + '<b>' + counts[extra.id] + '실</b></span>';
      }).join('');
    }

    if (qRoomsEl) {
      if (!quote.rows.length) {
        qRoomsEl.innerHTML = '<p class="muted-line">객실 수를 입력하면 객실별 구성이 표시됩니다.</p>';
      } else {
        qRoomsEl.innerHTML = quote.rows.map(function (row) {
          const rentals = C.summaryLine(row.config);
          const rentalParts = rentals.split(' · ').filter(Boolean);
          const detail = '<span class="room-rental">' + rentalParts.map(function (m) { return '<span class="nowrap">' + esc(m) + '</span>'; }).join(', ') + '</span>';
          const unit = row.room.kind === 'common' ? '곳' : '실';
          return '' +
            '<div class="q-room-row' + (row.room.kind === 'common' ? ' is-common' : '') + '">' +
              '<div><b>' + (row.room.kind === 'common' ? '공용 · ' : '') + row.room.label + ' · ' + row.count + unit + '</b><span class="room-detail">' + detail + '</span></div>' +
              '<div><b>' + C.won(row.monthly) + '</b><span>1' + unit + ' ' + C.won(row.unit) + (row.pending ? ' · 상담 ' + row.pending + '건' : '') + '</span><em>할인 ' + C.won(row.cardMonthly) + '</em></div>' +
            '</div>';
        }).join('');
      }
    }
  }

  function catDetail(cat, quote) {
    if (cat === 'rental' || cat === 'tv') {
      const units = quote.rows.reduce(function (sum, row) {
        return sum + row.lines.filter(function (line) { return line.cat === cat; }).length * row.count;
      }, 0);
      return quote.rows.length + '개 타입 · ' + units + '대';
    }
    return '전 객실 ' + quote.totalRooms + '실';
  }

  function renderAside() {
    const quote = C.buildQuote(state);
    setText('[data-a-rooms]', quote.totalRooms);
    setText('[data-a-types]', quote.rows.length);
    setText('[data-a-common]', quote.commonCount);
    setText('[data-a-normal]', C.won(quote.normal));
    setText('[data-a-card]', C.won(quote.card));
    setText('[data-a-card-label]', '모두의 할인가 · ' + Math.round(quote.rate * 100) + '%');
    setText('[data-a-save]', C.won(quote.save) + ' 절약');
    setText('[data-a-save-annual]', '월 ' + C.won(quote.save) + ' × 12개월 = 연 ' + C.won(quote.save * 12) + ' 절약');
    setText('[data-a-per]', C.won(quote.perRoom));
    setText('[data-a-per-card]', C.won(quote.perRoomCard));
    const pendingRow = $('[data-a-pending]');
    if (pendingRow) {
      pendingRow.hidden = quote.pending === 0;
      setText('[data-a-pending-count]', quote.pending + '건');
    }
    const label = ui.step === 1 ? '상품 구성 보기' : ui.step === 2 ? '견적 확인' : '상담 신청';
    $$('[data-aside-next], [data-m-next]').forEach(function (button) { button.textContent = label; });
  }

  function renderMobile() {
    const quote = C.buildQuote(state);
    setText('[data-m-normal]', C.won(quote.normal));
  }

  function setText(selector, value) {
    $$(selector).forEach(function (el) { el.textContent = value; });
  }

  function goStep(step) {
    if (step < 1) step = 1;
    if (step > 3) step = 3;
    const quoteForStep = C.buildQuote(state);
    if (step > 1 && quoteForStep.totalRooms === 0 && quoteForStep.commonCount === 0) {
      toast('객실 수 또는 공용시설을 먼저 추가해주세요.');
      return;
    }
    ui.step = step;
    ui.editing = false;
    ui.openCat = null;
    ensureActive();
    render();
    const progress = $('.q-progress');
    if (progress) {
      const top = progress.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  function toast(message) {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-show'); }, 2400);
  }

  /* ── step 1 events ──────────────────────────────────── */
  if (roomConfigEl) {
    roomConfigEl.addEventListener('click', function (event) {
      const button = event.target.closest('[data-count]');
      if (!button) return;
      const row = button.closest('[data-room]');
      const room = state.rooms.find(function (r) { return r.id === row.dataset.room; });
      if (!room) return;
      room.count = Math.max(0, Math.min(500, room.count + Number(button.dataset.count)));
      if (room.count > 0) ui.activeRoom = room.id;
      render();
    });

  }

  function updatePyeong(room, value) {
    const oldPyeong = room.pyeong;
    const p = Math.max(1, Math.min(100, Math.round(Number(value) || oldPyeong)));
    const oldRec = C.recommendConfig(oldPyeong, room.kind);
    const nextRec = C.recommendConfig(p, room.kind);
    const cfg = state.configs[room.id];
    if (cfg) {
      if (cfg.tv && oldRec.tv && cfg.tv.id === oldRec.tv.id) cfg.tv = nextRec.tv;
      ['purifier', 'air', 'bidet'].forEach(function (slot) {
        if (cfg.rental[slot] && oldRec.rental[slot] && cfg.rental[slot].id === oldRec.rental[slot].id) {
          cfg.rental[slot] = nextRec.rental[slot];
        }
      });
    }
    room.pyeong = p;
    if (!room.fixed && room.kind !== 'common') room.label = p + '평형';
    render();
    toast(room.label + ' 기준 추천 구성을 다시 계산했습니다.');
  }

  function addRoom() {
    const p = 7;
    const id = 'rc' + Date.now();
    state.rooms.push({
      id: id, kind: 'room', label: p + '평형', pyeong: p, grade: '커스텀',
      count: 0, fixed: false, templateId: ''
    });
    state.configs[id] = C.recommendConfig(p, 'room');
    ui.activeRoom = id;
    render();
    const input = document.querySelector('[data-pyeong="' + id + '"]');
    if (input) { input.focus(); input.select(); }
    toast('평형을 추가했습니다. 평형 숫자를 입력하세요.');
  }

  function addCommon(templateId) {
    const t = D.commonTemplates.find(function (x) { return x.id === templateId; }) || D.commonTemplates[0];
    if (!t) return;
    let room = state.rooms.find(function (r) { return r.kind === 'common' && r.templateId === t.id; });
    if (room) {
      room.count = Math.min(500, room.count + 1);
    } else {
      room = {
        id: 'c_' + t.id, kind: 'common', label: t.label, pyeong: t.pyeong,
        grade: t.grade, count: 1, fixed: false, templateId: t.id
      };
      state.rooms.push(room);
      state.configs[room.id] = C.clone(t.config || C.recommendConfig(t.pyeong, 'common'));
      if (t.tv !== undefined) state.configs[room.id].tv = t.tv ? C.clone(t.tv) : null;
      state.configs[room.id].network = { carrier: 'lg', plan: 'lg500', addons: [] };
    }
    ui.activeRoom = room.id;
    render();
    toast(t.label + ' 공용시설을 추가했습니다.');
  }

  $$('[data-preset]').forEach(function (button) {
    button.addEventListener('click', function () {
      const preset = button.dataset.preset;
      const counts = {
        '30': { r10: 10, r8: 10, r5: 10, rs: 0 },
        '20': { r10: 8, r8: 6, r5: 6, rs: 0 },
        '50': { r10: 20, r8: 20, r5: 10, rs: 0 },
        'clear': { r10: 0, r8: 0, r5: 0, rs: 0 }
      }[preset];
      if (!counts) return;
      state.rooms.forEach(function (room) {
        if (room.kind === 'common') room.count = 0;
        else room.count = counts[room.id] || 0;
      });
      ui.activeRoom = null;
      render();
      if (preset !== 'clear') toast('객실 구성을 적용했습니다.');
    });
  });

  const budgetEl = $('[data-budget]');
  if (budgetEl) {
    budgetEl.addEventListener('input', function () {
      const digits = budgetEl.value.replace(/[^0-9]/g, '');
      const value = digits ? Number(digits) : 0;
      state.budget = value > 0 ? value : null;
      budgetEl.value = value > 0 ? value.toLocaleString('ko-KR') : '';
      renderBudget();
      save();
    });
  }

  document.addEventListener('click', function (event) {
    const fit = event.target.closest('[data-budget-fit]');
    if (fit) { fitBudget(); return; }
    const addRoomButton = event.target.closest('[data-add-room]');
    if (addRoomButton) { addRoom(); return; }
    const addCommonButton = event.target.closest('[data-add-common]');
    if (addCommonButton) {
      const select = $('[data-common-template]');
      addCommon(select ? select.value : 'lobby');
      return;
    }
    const removeRoomButton = event.target.closest('[data-remove-room]');
    if (removeRoomButton) {
      const id = removeRoomButton.dataset.removeRoom;
      state.rooms = state.rooms.filter(function (r) { return r.id !== id; });
      delete state.configs[id];
      if (ui.activeRoom === id) ui.activeRoom = null;
      render();
      return;
    }
    const removeCommonButton = event.target.closest('[data-remove-common]');
    if (removeCommonButton) {
      const id = removeCommonButton.dataset.removeCommon;
      state.rooms = state.rooms.filter(function (r) { return r.id !== id; });
      delete state.configs[id];
      if (ui.activeRoom === id) ui.activeRoom = null;
      render();
    }
  });

  document.addEventListener('change', function (event) {
    const pyeongInput = event.target.closest('[data-pyeong]');
    if (pyeongInput) {
      const room = state.rooms.find(function (r) { return r.id === pyeongInput.dataset.pyeong; });
      if (room) updatePyeong(room, pyeongInput.value);
    }
  });

  /* ── step 2 events ──────────────────────────────────── */
  if (tabsEl) {
    tabsEl.addEventListener('click', function (event) {
      const button = event.target.closest('[data-room-tab]');
      if (!button) return;
      ui.activeRoom = button.dataset.roomTab;
      ui.editing = false;
      ui.openCat = null;
      renderTabs();
      renderBundle();
    });
  }

  if (bundleEl) {
    bundleEl.addEventListener('click', function (event) {
      const cfg = state.configs[ui.activeRoom];
      if (!cfg) return;

      const edit = event.target.closest('[data-edit]');
      if (edit) {
        ui.openCat = ui.openCat ? null : 'tv';
        renderBundle();
        return;
      }
      const catOpen = event.target.closest('[data-cat-open]');
      if (catOpen) {
        ui.openCat = catOpen.dataset.catOpen;
        renderBundle();
        return;
      }
      const catClose = event.target.closest('[data-cat-close]');
      if (catClose) {
        ui.openCat = null;
        renderBundle();
        return;
      }
      const pick = event.target.closest('[data-pick-product]');
      if (pick) {
        const slot = pick.dataset.pickSlot;
        const product = C.product(pick.dataset.pickProduct);
        if (!product) return;
        const option = pick.dataset.pickOption || product.options[0].key;
        if (slot === 'tv') cfg.tv = { id: product.id, opt: option };
        else cfg.rental[slot] = { id: product.id, opt: option };
        render();
        toast(product.name + ' 구성을 적용했습니다.');
        return;
      }
      const removeSlot = event.target.closest('[data-remove-slot]');
      if (removeSlot) {
        const slot = removeSlot.dataset.removeSlot;
        if (slot === 'tv') cfg.tv = null;
        else cfg.rental[slot] = null;
        render();
        return;
      }
      const removeExtra = event.target.closest('[data-remove-extra]');
      if (removeExtra) {
        cfg.extras = (Array.isArray(cfg.extras) ? cfg.extras : []).filter(function (id) { return id !== removeExtra.dataset.removeExtra; });
        render();
        return;
      }
      const carrier = event.target.closest('[data-carrier]');
      if (carrier) {
        const c = D.carriers.find(function (x) { return x.id === carrier.dataset.carrier; });
        if (c) {
          cfg.network = { carrier: c.id, plan: c.plans[0].id, addons: [] };
          cfg.services.network = true;
          render();
        }
        return;
      }
      const plan = event.target.closest('[data-plan]');
      if (plan) {
        if (!cfg.network) cfg.network = { carrier: 'lg', plan: 'lg500', addons: [] };
        cfg.network.plan = plan.dataset.plan;
        cfg.services.network = true;
        render();
        return;
      }
      const networkOn = event.target.closest('[data-network-on]');
      if (networkOn) {
        cfg.services.network = true;
        render();
        toast('통신 구성을 포함했습니다.');
        return;
      }
      const networkOff = event.target.closest('[data-network-off]');
      if (networkOff) {
        cfg.services.network = false;
        render();
        toast('통신을 제외했습니다.');
        return;
      }
      const applyAll = event.target.closest('[data-apply-all]');
      if (applyAll) {
        C.applySharedToAll(state, ui.activeRoom);
        render();
        toast('같은 유형의 객실에 서비스·추가 품목을 적용했습니다.');
      }
    });

    bundleEl.addEventListener('change', function (event) {
      const cfg = state.configs[ui.activeRoom];
      if (!cfg) return;
      const toggle = event.target.closest('input[data-service]');
      if (toggle) {
        cfg.services[toggle.dataset.service] = toggle.checked;
        render();
        return;
      }
      const extra = event.target.closest('input[data-extra]');
      if (extra) {
        const list = Array.isArray(cfg.extras) ? cfg.extras.slice() : [];
        const id = extra.dataset.extra;
        if (extra.checked) {
          if (list.indexOf(id) === -1) list.push(id);
        } else {
          const index = list.indexOf(id);
          if (index !== -1) list.splice(index, 1);
        }
        cfg.extras = list;
        render();
        return;
      }
      const addon = event.target.closest('input[data-addon]');
      if (addon) {
        if (!cfg.network) cfg.network = { carrier: 'lg', plan: 'lg500', addons: [] };
        const id = addon.dataset.addon;
        const list = Array.isArray(cfg.network.addons) ? cfg.network.addons.slice() : [];
        if (addon.checked) {
          if (list.indexOf(id) === -1) list.push(id);
          cfg.services.network = true;
        } else {
          const index = list.indexOf(id);
          if (index !== -1) list.splice(index, 1);
        }
        cfg.network.addons = list;
        render();
      }
    });
  }

  /* ── step navigation ────────────────────────────────── */
  $$('.progress-step').forEach(function (button) {
    button.addEventListener('click', function () { goStep(Number(button.dataset.goto)); });
  });
  document.addEventListener('click', function (event) {
    const next = event.target.closest('[data-next]');
    if (next) { goStep(ui.step + 1); return; }
    const prev = event.target.closest('[data-prev]');
    if (prev) { goStep(ui.step - 1); return; }
    const aside = event.target.closest('[data-aside-next]');
    if (aside) {
      if (ui.step < 3) goStep(ui.step + 1);
      else scrollToConsult();
      return;
    }
    const mobile = event.target.closest('[data-m-next]');
    if (mobile) {
      if (ui.step < 3) goStep(ui.step + 1);
      else scrollToConsult();
      return;
    }
    const print = event.target.closest('[data-print]');
    if (print) { window.print(); return; }
    const consult = event.target.closest('[data-consult]');
    if (consult) scrollToConsult();
  });

  function scrollToConsult() {
    const panel = document.getElementById('consult');
    if (!panel) return;
    panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(function () {
      const input = panel.querySelector('input[name="name"]');
      if (input) input.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 420);
  }

  /* ── discount ───────────────────────────────────────── */
  if (qRateEl) {
    qRateEl.addEventListener('change', function () {
      state.rate = Number(qRateEl.value) / 100;
      renderQuote();
      renderAside();
      renderMobile();
      renderBudget();
      save();
    });
  }



  /* ── quote form ─────────────────────────────────────── */
  if (qForm && qSuccess) {
    const nameEl = $('[data-q-success-name]', qSuccess);
    const summaryEl = $('[data-q-success-summary]', qSuccess);

    qForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const fields = qForm.elements;
      const name = fields.name.value.trim();
      const phone = fields.phone.value.replace(/[^0-9]/g, '');
      const consent = fields.consent.checked;
      let valid = true;

      [fields.name, fields.phone].forEach(function (input) { input.classList.remove('field-error'); });
      if (!name) { fields.name.classList.add('field-error'); valid = false; }
      if (!/^0[0-9]{8,10}$/.test(phone)) { fields.phone.classList.add('field-error'); valid = false; }
      if (!consent) valid = false;
      if (!valid) {
        if (!consent) fields.consent.focus();
        else if (!name) fields.name.focus();
        else fields.phone.focus();
        return;
      }

      const quote = C.buildQuote(state);
      if (nameEl) nameEl.textContent = name;
      if (summaryEl) {
        summaryEl.innerHTML = '<b>' + quote.totalRooms + '실</b> · 월 정상가 <b>' + C.won(quote.normal) +
          '</b><br>모두의 할인가 <b>' + C.won(quote.card) + '</b> · ' + esc(fields.hotel.value.trim() || '숙소명 미입력');
      }

      try {
        const key = 'mosol.consultations';
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        list.unshift({
          name: name, phone: phone, hotel: fields.hotel.value.trim(),
          rooms: quote.totalRooms, normal: quote.normal, card: quote.card,
          at: new Date().toISOString()
        });
        localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
      } catch (err) { /* storage unavailable */ }

      qForm.hidden = true;
      qSuccess.hidden = false;
      qSuccess.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });

    const reset = $('[data-q-reset]', qSuccess);
    if (reset) {
      reset.addEventListener('click', function () {
        qForm.reset();
        qForm.hidden = false;
        qSuccess.hidden = true;
        qForm.elements.name.focus();
      });
    }
  }

  /* ── static extras ──────────────────────────────────── */
  const movingBody = $('[data-moving]');
  if (movingBody) {
    movingBody.innerHTML = D.moving.map(function (row) {
      return '<tr><td>' + row.type + '</td><td>' + C.format(row.move) + '</td><td>' + C.format(row.disassemble) +
        '</td><td>' + C.format(row.relocate) + '</td><td>' + C.format(row.remove) + '</td></tr>';
    }).join('');
  }
  const printDate = $('[data-print-date]');
  if (printDate) {
    printDate.textContent = new Date().toLocaleDateString('ko-KR') + ' · HSO · 02-554-3981 · help@hsoperation.com';
  }

  window.addEventListener('beforeprint', function () {
    $$('details').forEach(function (item) { item.open = true; });
  });

  render();
})();
