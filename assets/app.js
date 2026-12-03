/* 모두의 솔루션 — 랜딩 인터랙션 */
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

  /* ── header ─────────────────────────────────────────── */
  const header = $('[data-header]');
  if (header) {
    const onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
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
    });
  }

  /* ── hero live quote ────────────────────────────────── */
  const rowsEl = $('[data-mix-rows]');
  let heroState = C.defaultState();
  heroState.rooms.forEach(function (r) {
    if (['c_lobby', 'c_dining', 'c_front', 'c_laundry', 'c_lounge'].indexOf(r.id) !== -1) r.count = 1;
  });

  function heroRooms() {
    return heroState.rooms.filter(function (r) { return r.kind !== 'common' && r.id !== 'rs'; });
  }

  function adjustCommon(delta) {
    const commons = heroState.rooms.filter(function (r) { return r.kind === 'common'; });
    if (delta > 0) {
      const empty = commons.find(function (r) { return r.count === 0; });
      if (empty) empty.count = 1;
      else if (commons.length) commons[commons.length - 1].count = Math.min(5, commons[commons.length - 1].count + 1);
    } else {
      for (let i = commons.length - 1; i >= 0; i -= 1) {
        if (commons[i].count > 0) {
          commons[i].count = Math.max(0, commons[i].count - 1);
          break;
        }
      }
    }
  }

  function renderHero() {
    if (!rowsEl) return;
    const roomHtml = heroRooms().map(function (room) {
      const cfg = heroState.configs[room.id];
      const calc = C.calcRoom(room, cfg, heroState.rate);
      return '' +
        '<div class="mix-row" data-room="' + room.id + '">' +
          '<div class="mix-room"><b>' + room.label + '</b><span>' + room.grade + ' · ' + room.count + '실</span></div>' +
          '<div class="mix-controls">' +
            '<button type="button" data-step="-1" aria-label="' + room.label + ' 객실 수 줄이기">−</button>' +
            '<span>' + room.count + '</span>' +
            '<button type="button" data-step="1" aria-label="' + room.label + ' 객실 수 늘리기">+</button>' +
          '</div>' +
          '<div class="mix-price"><b>' + C.format(calc.total * room.count) + '</b><span>원/월</span><em>할인 ' + C.format(calc.cardTotal * room.count) + '</em></div>' +
        '</div>';
    }).join('');
    const commons = heroState.rooms.filter(function (r) { return r.kind === 'common' && r.count > 0; });
    let commonMonthly = 0;
    let commonCard = 0;
    let commonCount = 0;
    commons.forEach(function (room) {
      const calc = C.calcRoom(room, heroState.configs[room.id], heroState.rate);
      commonMonthly += calc.total * room.count;
      commonCard += calc.cardTotal * room.count;
      commonCount += room.count;
    });
    const commonHtml = '<div class="mix-row is-common">' +
      '<div class="mix-room"><b>공용시설</b><span>로비·조식당·안내데스크·세탁실·라운지 등</span></div>' +
      '<div class="mix-controls">' +
        '<button type="button" data-common-step="-1" aria-label="공용시설 수 줄이기">−</button>' +
        '<span>' + commonCount + '</span>' +
        '<button type="button" data-common-step="1" aria-label="공용시설 수 늘리기">+</button>' +
      '</div>' +
      '<div class="mix-price"><b>' + C.format(commonMonthly) + '</b><span>원/월</span><em>할인 ' + C.format(commonCard) + '</em></div>' +
    '</div>';
    rowsEl.innerHTML = roomHtml + commonHtml;

    const quote = C.buildQuote(heroState);
    const totalEl = $('[data-total-rooms]');
    const normalEl = $('[data-mix-normal]');
    const cardEl = $('[data-mix-card]');
    const saveEl = $('[data-mix-save]');
    const saveAnnualEl = $('[data-mix-save-annual]');
    if (totalEl) totalEl.textContent = quote.totalRooms;
    if (normalEl) normalEl.textContent = C.format(quote.normal);
    if (cardEl) cardEl.textContent = C.won(quote.card);
    if (saveEl) saveEl.textContent = '연 ' + C.won(quote.save * 12) + ' 절약';
    if (saveAnnualEl) saveAnnualEl.textContent = '월 ' + C.won(quote.save) + ' 절약 × 12개월';
  }

  if (rowsEl) {
    rowsEl.addEventListener('click', function (event) {
      const commonButton = event.target.closest('[data-common-step]');
      if (commonButton) {
        adjustCommon(Number(commonButton.dataset.commonStep));
        renderHero();
        return;
      }
      const button = event.target.closest('[data-step]');
      if (!button) return;
      const row = button.closest('[data-room]');
      const room = heroState.rooms.find(function (r) { return r.id === row.dataset.room; });
      if (!room) return;
      room.count = Math.max(0, Math.min(60, room.count + Number(button.dataset.step)));
      renderHero();
    });
    renderHero();
  }

  const goQuote = $('[data-go-quote]');
  if (goQuote) {
    goQuote.addEventListener('click', function (event) {
      event.preventDefault();
      const json = JSON.stringify(heroState);
      try {
        localStorage.setItem('mosol.quote.v1', json);
      } catch (err) { /* storage unavailable */ }
      window.location.href = 'quote.html?state=' + encodeURIComponent(json);
    });
  }

  /* ── TV recommendations ─────────────────────────────── */
  function renderTvSection() {
    const el = $('[data-tv-groups]');
    if (!el) return;
    el.innerHTML = [10, 8, 5].map(function (pyeong) {
      const options = C.tvOptionsFor(pyeong, D.meta.cardRate);
      if (!options.length) return '';
      const size = options[0].product.size;
      const rows = options.map(function (item, index) {
        const p = item.product;
        const badgeClass = index === 0 ? 'is-value' : index === 1 ? 'is-premium' : 'is-alt';
        return '' +
          '<div class="tv-row' + (index === 0 ? ' is-recommended' : '') + '">' +
            '<span class="tv-thumb"><b>' + p.size + '"</b><small>' + p.brand + '</small></span>' +
            '<div class="tv-row-info"><b>' + p.name + '</b><span class="tv-badge ' + badgeClass + '">' + item.badge + '</span></div>' +
            '<div class="tv-row-price"><span>정상가</span><b>' + C.priceText(item.normal) + '</b></div>' +
            '<div class="tv-row-price"><span>모두의 할인가</span><b>' + C.priceText(item.card) + '</b></div>' +
          '</div>';
      }).join('');
      return '' +
        '<div class="tv-group">' +
          '<div class="tv-group-head"><b>' + pyeong + '평형</b><span>' + size + '인치 추천</span></div>' +
          '<div class="tv-group-rows">' + rows + '</div>' +
          '<a class="tv-group-link" href="quote.html">이 인치로 견적 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></a>' +
        '</div>';
    }).join('');
  }

  /* ── 30실 example (data-driven) ─────────────────────── */
  /* ── best appliance picks ───────────────────────────── */
  const bestLabels = { purifier: '정수기', bidet: '비데', air: '공기청정기', aircon: '에어컨', laundry: '세탁기' };

  function productPrice(p) {
    const opt = p.options && p.options[0];
    return opt ? opt.price : null;
  }

  function renderBest(cat) {
    const grid = $('[data-best-grid]');
    if (!grid) return;
    const list = D.products.filter(function (p) { return p.cat === cat; })
      .sort(function (a, b) {
        if (a.promo !== b.promo) return a.promo ? -1 : 1;
        const ap = productPrice(a);
        const bp = productPrice(b);
        if (typeof ap !== 'number') return 1;
        if (typeof bp !== 'number') return -1;
        return ap - bp;
      }).slice(0, 4);
    grid.innerHTML = list.map(function (p) {
      const price = productPrice(p);
      const image = p.image ? '<img src="' + p.image + '" alt="' + esc(p.name) + '" loading="lazy">' : '<span class="best-noimg">' + esc(p.catLabel) + '</span>';
      return '<a class="best-card" href="quote.html?preset=30">' +
        '<figure class="best-photo">' + image + (p.promo ? '<span class="best-badge">0원 특별할인</span>' : '') + '</figure>' +
        '<div class="best-body"><span class="best-brand">' + esc(p.catLabel) + ' · ' + esc(p.tier) + '</span>' +
          '<b>' + esc(p.name) + '</b><span class="best-meta">' + esc(p.tag) + '</span>' +
          '<div class="best-price"><span>월 렌탈료</span><strong>' + C.priceText(price) + '</strong></div>' +
          '<em>견적에서 선택 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></em>' +
        '</div>' +
      '</a>';
    }).join('');
  }

  const bestTabs = $$('[data-best]');
  bestTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      bestTabs.forEach(function (other) {
        other.classList.toggle('is-active', other === tab);
        other.setAttribute('aria-selected', String(other === tab));
      });
      renderBest(tab.dataset.best);
    });
  });
  if (bestTabs.length) renderBest('purifier');

  function renderExample() {
    const rowsEl = $('[data-example-rows]');
    if (!rowsEl) return;
    const quote = C.buildQuote(C.defaultState());
    setAll('[data-example-normal]', C.won(quote.normal));
    setAll('[data-example-card]', C.won(quote.card));
    setAll('[data-example-save]', C.won(quote.save) + ' 절약');
    setAll('[data-example-total]', C.won(quote.normal));
    setAll('[data-example-per]', C.won(quote.perRoom));
    rowsEl.innerHTML = quote.rows.map(function (row) {
      const models = C.summaryLine(row.config);
      const modelCount = models ? models.split(' · ').length : 0;
      return '<tr>' +
        '<td>' + row.room.label + ' · ' + row.count + '실</td>' +
        '<td><span class="sheet-models">' + models + '</span>' +
          '<span class="sub"><span class="sub-rental">렌탈 ' + modelCount + '종, </span>TV·조명·스피커 등 가전 포함</span></td>' +
        '<td>' + C.format(row.monthly) + '</td>' +
      '</tr>';
    }).join('');
    const bars = $('[data-example-bars]');
    if (bars) {
      bars.innerHTML = quote.rows.map(function (row) {
        return '<i style="width:' + (row.monthly / quote.normal * 100).toFixed(1) + '%"></i>';
      }).join('');
    }
  }

  function showcaseDemo(item) {
    const demo = C.defaultState();
    demo.rooms.forEach(function (r) { r.count = 0; });
    if (item.id === 'common') {
      demo.rooms.forEach(function (r) {
        if (r.id === 'c_lobby' || r.id === 'c_dining') r.count = 1;
      });
    } else {
      const room = demo.rooms.find(function (r) { return r.id === item.preset; });
      if (room) room.count = item.count;
    }
    return demo;
  }

  function renderExampleShowcase() {
    const el = $('[data-example-rooms]');
    if (!el) return;
    el.innerHTML = D.roomShowcase.map(function (item) {
      const quote = C.buildQuote(showcaseDemo(item));
      const row = quote.rows[0];
      const cfg = row ? row.config : C.recommendConfig(item.pyeong, item.id === 'common' ? 'common' : 'room');
      const models = C.summaryLine(cfg).split(' · ').filter(Boolean).slice(0, 4);
      const label = item.id === 'common' ? '공용시설 2곳' : item.label;
      const price = item.id === 'common'
        ? quote.commonRows.reduce(function (sum, r) { return sum + r.monthly; }, 0)
        : (row ? row.monthly : 0);
      return '<button type="button" class="showcase-card" data-showcase="' + item.id + '">' +
        '<figure class="showcase-photo"><img src="' + item.photo + '" alt="' + esc(label) + ' 실제 객실 예시" loading="lazy"><figcaption>' + (item.id === 'common' ? '공용 라운지' : '실제 운영 객실') + '</figcaption></figure>' +
        '<div class="showcase-body"><span class="showcase-kicker">' + (item.id === 'common' ? 'COMMON AREA' : item.pyeong + 'PYEONG') + '</span>' +
          '<b>' + esc(label) + '</b>' +
          '<p>' + (models.length ? models.map(function (m) { return '<span class="nowrap">' + esc(m) + '</span>'; }).join(', ') + (models.length === 4 ? ' 외' : '') : '공용 가전 구성') + '</p>' +
          '<div class="showcase-price"><span>' + (item.id === 'common' ? '2곳 월 예상' : item.count + '실 월') + '</span><strong>' + C.won(price) + '</strong></div>' +
          '<span class="showcase-link">자세히 보기 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></span>' +
        '</div>' +
      '</button>';
    }).join('');
  }

  function showcaseDetailHtml(item) {
    const quote = C.buildQuote(showcaseDemo(item));
    const label = item.id === 'common' ? '공용시설 2곳' : item.label;
    const groups = quote.rows.map(function (row) {
      const unit = row.room.kind === 'common' ? '곳' : '실';
      const lines = row.lines.map(function (line) {
        const p = line.product;
        const price = line.pending ? '상담' : C.priceText(line.price);
        return '<div class="detail-line">' +
          '<div class="detail-line-copy"><b>' + esc(line.label) + '</b>' +
            '<span>' + esc(p ? p.spec : '') + '</span>' +
            '<em>' + esc(line.detail || '') + '</em>' +
          '</div>' +
          '<strong>' + price + '</strong>' +
        '</div>';
      }).join('');
      return '<div class="detail-group">' +
        '<div class="detail-group-head"><b>' + esc(row.room.label) + '</b><span>' + row.count + unit + '</span></div>' +
        lines +
      '</div>';
    }).join('');
    const link = 'quote.html?preset=' + (item.id === 'common' ? 'common' : item.id);
    return '<div class="showcase-detail-media"><img src="' + item.photo + '" alt="' + esc(label) + ' 실제 객실 예시"><figcaption>' + (item.id === 'common' ? '공용 라운지 · 실제 운영 시설' : '실제 운영 객실') + '</figcaption></div>' +
      '<div class="showcase-detail-content">' +
        '<span class="showcase-kicker">' + (item.id === 'common' ? 'COMMON AREA' : item.pyeong + 'PYEONG') + '</span>' +
        '<h2>' + esc(label) + '</h2>' +
        '<p class="showcase-detail-lead">실제 객실 사진과 가견적에 포함되는 가전 모델·사양입니다. 아래 구성으로 바로 견적을 시작할 수 있습니다.</p>' +
        '<div class="showcase-detail-summary"><div><span>정상가</span><b>' + C.won(quote.normal) + '</b></div><div><span>모두의 할인가 7%</span><b>' + C.won(quote.card) + '</b></div></div>' +
        '<div class="detail-groups">' + groups + '</div>' +
        '<div class="showcase-detail-actions"><a class="btn btn-primary" href="' + link + '">내 객실 상세 견적 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></a><button class="btn btn-ghost" type="button" data-showcase-close>닫기</button></div>' +
      '</div>';
  }

  const showcaseModal = $('[data-showcase-modal]');
  let showcaseLastFocus = null;

  function closeShowcase() {
    if (!showcaseModal || showcaseModal.hidden) return;
    showcaseModal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (showcaseLastFocus) showcaseLastFocus.focus();
  }

  function openShowcase(id) {
    if (!showcaseModal) return;
    const item = D.roomShowcase.find(function (x) { return x.id === id; });
    if (!item) return;
    const card = document.querySelector('[data-showcase="' + id + '"]');
    showcaseLastFocus = card;
    const body = $('[data-showcase-body]', showcaseModal);
    if (body) body.innerHTML = showcaseDetailHtml(item);
    showcaseModal.hidden = false;
    document.body.classList.add('no-scroll');
    const close = $('[data-showcase-close]', showcaseModal);
    if (close) close.focus();
  }

  document.addEventListener('click', function (event) {
    const card = event.target.closest('[data-showcase]');
    if (card) { event.preventDefault(); openShowcase(card.dataset.showcase); return; }
    const close = event.target.closest('[data-showcase-close]');
    if (close) { event.preventDefault(); closeShowcase(); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeShowcase();
  });

  function setAll(selector, value) {
    $$(selector).forEach(function (el) { el.textContent = value; });
  }

  /* ── buying guide modal ─────────────────────────────── */
  const GUIDES = {
    purifier: {
      kicker: 'GUIDE 01 · 정수기',
      title: '정수기 구매가이드',
      image: 'assets/img/cp7211n.png',
      intro: '객실 정수기는 설치 공간과 급수 방식이 먼저입니다. 냉·온수 필요 여부와 하루 사용량을 기준으로 고르세요.',
      checks: [
        '직수형은 수도 연결과 배수 위치가 필요합니다.',
        '탱크형은 설치가 쉽지만 물통 세척 주기를 확인해야 합니다.',
        '객실과 공용 라운지의 하루 사용량을 확인하세요.',
        '냉수만 필요한지, 온수·얼음까지 필요한지 정하세요.',
        '필터 교체 주기와 방문 A/S 조건을 확인하세요.'
      ],
      tips: [
        ['5~8평 객실', '슬림 직수·냉정수기'],
        ['10평 이상 객실', '냉온정수기'],
        ['라운지·조식당', '얼음·대용량 정수기']
      ],
      models: ['CHP7211N', 'CP7211N']
    },
    air: {
      kicker: 'GUIDE 02 · 공기청정기',
      title: '공기청정기 구매가이드',
      image: 'assets/img/ap1023f.png',
      intro: '객실 평형과 필터 성능, 취침 시 소음이 핵심입니다. 공용 라운지는 더 넓은 청정면적이 필요합니다.',
      checks: [
        '객실 평형과 청정면적이 맞는지 확인하세요.',
        '필터 등급과 교체 주기, 필터 비용을 확인하세요.',
        '취침 모드의 소음 수준을 확인하세요.',
        '공용 라운지·복도는 20평형 이상을 검토하세요.',
        '설치 공간과 전원 위치를 확인하세요.'
      ],
      tips: [
        ['5평형', '16㎡ 전후 소형 모델'],
        ['8평형', '26㎡ 전후 모델'],
        ['10평형', '33㎡ 전후 모델'],
        ['20~30평 공용', '66~99㎡ 모델']
      ],
      models: ['AP1023F', 'AP2023K']
    },
    bidet: {
      kicker: 'GUIDE 03 · 비데',
      title: '비데 구매가이드',
      image: 'assets/img/ba52.png',
      intro: '욕실 전원과 수압, 방수 조건을 먼저 확인해야 합니다. 투숙객 사용 편의성과 관리 난이도도 함께 보세요.',
      checks: [
        '욕실 전원 콘센트와 누전 차단 여부를 확인하세요.',
        '수압과 급수 위치, 호스 길이를 확인하세요.',
        '방수 등급과 자동 개폐 여부를 확인하세요.',
        '외국인 투숙객이 많다면 국·영문 패널을 선택하세요.',
        '방문 A/S와 필터·노즐 관리 조건을 확인하세요.'
      ],
      tips: [
        ['일반 객실', '국문 패널 기본형'],
        ['외국인·스위트', '국·영문 패널'],
        ['공용 화장실', '자동 개폐·방수형']
      ],
      models: ['BA52A', 'BA52B']
    },
    tv: {
      kicker: 'GUIDE 04 · TV',
      title: 'TV 구매가이드',
      image: 'assets/img/tv-65.jpg',
      intro: '객실 평형에 맞는 화면 크기와 호텔 모드 지원 여부가 중요합니다. 벽걸이·스탠드 설치 방식도 함께 확인하세요.',
      checks: [
        '객실 평형별 권장 인치를 확인하세요.',
        '호텔 모드·외부 입력 잠금 기능을 확인하세요.',
        '벽걸이 브라켓과 콘센트 위치를 확인하세요.',
        '객실 Wi-Fi·IPTV 연결 방식을 확인하세요.',
        '브랜드 A/S와 교체 대응 조건을 확인하세요.'
      ],
      tips: [
        ['5평형', '43~50인치'],
        ['8평형', '55인치'],
        ['10평형', '65인치'],
        ['스위트', '75인치']
      ],
      models: ['TV65_SS', 'TV55_LG']
    },
    aircon: {
      kicker: 'GUIDE 05 · 에어컨',
      title: '에어컨 구매가이드',
      image: 'assets/img/ac-ceiling.jpg',
      intro: '시스템 에어컨과 스탠드형은 설치 조건이 다릅니다. 배관·실외기 위치와 전원 용량을 설치 전에 확인하세요.',
      checks: [
        '천장형 시스템인지 스탠드형인지 먼저 정하세요.',
        '실외기 설치 공간과 배관 경로를 확인하세요.',
        '객실 전원 용량과 차단기 위치를 확인하세요.',
        '냉방 풍량과 소음 수준을 확인하세요.',
        '필터 청소와 방문 유지관리 조건을 확인하세요.'
      ],
      tips: [
        ['객실', '천장형 시스템 에어컨'],
        ['로비·조식당', '스탠드 대용량'],
        ['노후 객실', '배관 교체·전원 증설 검토']
      ],
      models: ['AC_SYSTEM', 'AC_STAND']
    },
    laundry: {
      kicker: 'GUIDE 06 · 세탁·건조',
      title: '세탁기·건조기 가이드',
      image: 'assets/img/washer-lg.jpg',
      intro: '공용 세탁실은 동선과 용량이 핵심입니다. 건조 방식과 배수·전원 조건까지 함께 확인하세요.',
      checks: [
        '공용 세탁실 위치와 이용 동선을 확인하세요.',
        '객실 수와 린넨 회수량에 맞는 용량을 선택하세요.',
        '건조 방식(배기·콘덴서·히트펌프)을 확인하세요.',
        '배수와 전원, 환기 조건을 확인하세요.',
        '소음·진동과 방문 관리 조건을 확인하세요.'
      ],
      tips: [
        ['소규모 숙소', '10~15kg 세탁+건조'],
        ['중대형 숙소', '대용량 세탁기+건조기 분리'],
        ['공용 세탁실', '동선 짧은 일렬 배치']
      ],
      models: ['WASH15', 'DRY10']
    }
  };

  const guideModal = $('[data-guide-modal]');
  let guideLastFocus = null;

  function guideModalHtml(id) {
    const g = GUIDES[id];
    if (!g) return '';
    const models = (g.models || []).map(function (pid) {
      const p = D.products.find(function (x) { return x.id === pid; });
      if (!p) return '';
      const o = p.options && p.options[0];
      return '<div class="guide-model"><div><b>' + esc(p.name) + '</b><span>' + esc(p.spec) + '</span></div><strong>' + C.priceText(o ? o.price : null) + '</strong></div>';
    }).join('');
    return '<div class="guide-modal-media"><img src="' + g.image + '" alt="' + esc(g.title) + '"><figcaption>숙박업 가전 구매 가이드</figcaption></div>' +
      '<div class="guide-modal-content">' +
        '<span class="showcase-kicker">' + esc(g.kicker) + '</span>' +
        '<h2>' + esc(g.title) + '</h2>' +
        '<p class="showcase-detail-lead">' + esc(g.intro) + '</p>' +
        '<section class="guide-block"><h3>설치 전 체크리스트</h3><ul class="guide-check">' + g.checks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
        '<section class="guide-block"><h3>숙박업 추천 기준</h3><div class="guide-tips">' + g.tips.map(function (t) { return '<div><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></div>'; }).join('') + '</div></section>' +
        '<section class="guide-block"><h3>추천 모델</h3><div class="guide-models">' + models + '</div></section>' +
        '<div class="guide-modal-actions"><a class="btn btn-primary" href="quote.html?preset=30">내 객실에 맞는 견적 <svg class="ico" aria-hidden="true"><use href="#i-arrow"></use></svg></a><button class="btn btn-ghost" type="button" data-guide-close>닫기</button></div>' +
      '</div>';
  }

  function closeGuide() {
    if (!guideModal || guideModal.hidden) return;
    guideModal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (guideLastFocus) guideLastFocus.focus();
  }

  function openGuide(id) {
    if (!guideModal) return;
    const body = $('[data-guide-body]', guideModal);
    if (body) body.innerHTML = guideModalHtml(id);
    guideLastFocus = document.querySelector('[data-guide="' + id + '"]');
    guideModal.hidden = false;
    document.body.classList.add('no-scroll');
    const close = $('[data-guide-close]', guideModal);
    if (close) close.focus();
  }

  document.addEventListener('click', function (event) {
    const card = event.target.closest('[data-guide]');
    if (card) { event.preventDefault(); openGuide(card.dataset.guide); return; }
    const close = event.target.closest('[data-guide-close]');
    if (close) { event.preventDefault(); closeGuide(); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeGuide();
  });

  /* ── price table ────────────────────────────────────── */
  const priceBody = $('#priceBody');
  const priceCardsEl = $('[data-price-cards]');
  let activeFilter = 'all';
  let priceExpanded = false;
  const featuredProducts = ['CHP7211N', 'AP1023F', 'BA52A', 'CP7211N', 'MCB03'];

  function renderPriceTable() {
    if (!priceBody) return;
    const all = D.products.filter(function (p) { return p.source === 'coway'; });
    all.sort(function (a, b) {
      const ai = featuredProducts.indexOf(a.id);
      const bi = featuredProducts.indexOf(b.id);
      if (ai !== -1 || bi !== -1) {
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      }
      return 0;
    });
    const filtered = activeFilter === 'all' ? all : all.filter(function (p) { return p.cat === activeFilter; });
    const coway = priceExpanded ? filtered : filtered.slice(0, 5);
    priceBody.innerHTML = coway.map(function (p) {
      const cells = ['visit36', 'self36', 'visit60', 'self60'].map(function (key) {
        const opt = p.options.find(function (o) { return o.key === key; });
        return opt ? '<td>' + C.format(opt.price) + '</td>' : '<td class="dash">–</td>';
      }).join('');
      return '' +
        '<tr data-cat="' + p.cat + '">' +
          '<td><div class="model-cell"><img src="' + p.image + '" alt="" loading="lazy"><div><b>' + p.name + '</b><span>' + p.catLabel + '</span></div></div></td>' +
          '<td class="space-cell">' + p.tier + ' · ' + p.tag + '</td>' +
          cells +
        '</tr>';
    }).join('');

    if (priceCardsEl) {
      priceCardsEl.innerHTML = coway.map(function (p) {
        const cells = [['방문 36', 'visit36'], ['자가 36', 'self36'], ['방문 60', 'visit60'], ['자가 60', 'self60']].map(function (pair) {
          const opt = p.options.find(function (o) { return o.key === pair[1]; });
          return '<div class="price-cell' + (opt ? '' : ' is-off') + '"><span>' + pair[0] + '</span><b>' + (opt ? C.won(opt.price) : '—') + '</b></div>';
        }).join('');
        return '' +
          '<article class="price-card" data-cat="' + p.cat + '">' +
            '<div class="price-card-head"><img src="' + p.image + '" alt="" loading="lazy"><div><b>' + p.name + '</b><span>' + p.catLabel + ' · ' + p.tier + '</span></div></div>' +
            '<div class="price-card-grid">' + cells + '</div>' +
          '</article>';
      }).join('');
    }
    const more = $('[data-price-more]');
    if (more) {
      more.hidden = filtered.length <= 5;
      more.innerHTML = priceExpanded ? '접기 <span>−</span>' : '제품 더보기 <span>+</span>';
    }
  }

  function applyFilter() {
    if (!priceBody) return;
    $$('tr[data-cat]', priceBody).forEach(function (row) {
      row.hidden = activeFilter !== 'all' && row.dataset.cat !== activeFilter;
    });
    if (priceCardsEl) {
      $$('.price-card[data-cat]', priceCardsEl).forEach(function (card) {
        card.hidden = activeFilter !== 'all' && card.dataset.cat !== activeFilter;
      });
    }
  }

  $$('.tab[data-filter]').forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeFilter = tab.dataset.filter;
      $$('.tab[data-filter]').forEach(function (t) {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      renderPriceTable();
    });
  });

  const priceMore = $('[data-price-more]');
  if (priceMore) {
    priceMore.addEventListener('click', function () {
      priceExpanded = !priceExpanded;
      renderPriceTable();
    });
  }
  renderPriceTable();
  renderTvSection();
  renderExample();
  renderExampleShowcase();

  /* ── guide more ─────────────────────────────────────── */
  const guideMore = $('[data-guide-more]');
  if (guideMore) {
    let guideExpanded = false;
    guideMore.addEventListener('click', function () {
      guideExpanded = !guideExpanded;
      $$('[data-guide-extra]').forEach(function (card) {
        card.classList.toggle('is-hidden', !guideExpanded);
      });
      guideMore.innerHTML = guideExpanded ? '접기 <span>−</span>' : '가이드 더보기 <span>+</span>';
    });
  }

  /* ── promo banner carousel ──────────────────────────── */
  const promo = $('[data-promo]');
  if (promo) {
    const slides = $$('[data-promo-slide]', promo);
    const dotsEl = $('[data-promo-dots]', promo);
    const countEl = $('[data-promo-count]', promo);
    let promoIndex = 0;
    let promoTimer = null;

    if (dotsEl) {
      dotsEl.innerHTML = slides.map(function (_, i) {
        return '<button type="button" data-promo-dot="' + i + '" aria-label="' + (i + 1) + '번째 배너"></button>';
      }).join('');
    }

    function showPromo(nextIndex) {
      promoIndex = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        const active = i === promoIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      $$('[data-promo-dot]', promo).forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === promoIndex);
      });
      if (countEl) countEl.textContent = (promoIndex + 1) + ' / ' + slides.length;
      promo.classList.toggle('is-dark', slides[promoIndex].classList.contains('promo-night'));
    }

    function startPromo() {
      stopPromo();
      if (reduceMotion) return;
      promoTimer = window.setInterval(function () { showPromo(promoIndex + 1); }, 5000);
    }

    function stopPromo() {
      if (promoTimer) { window.clearInterval(promoTimer); promoTimer = null; }
    }

    const prev = $('[data-promo-prev]', promo);
    const next = $('[data-promo-next]', promo);
    if (prev) prev.addEventListener('click', function () { showPromo(promoIndex - 1); startPromo(); });
    if (next) next.addEventListener('click', function () { showPromo(promoIndex + 1); startPromo(); });
    promo.addEventListener('mouseenter', stopPromo);
    promo.addEventListener('mouseleave', startPromo);
    promo.addEventListener('focusin', stopPromo);
    promo.addEventListener('focusout', startPromo);
    if (dotsEl) dotsEl.addEventListener('click', function (event) {
      const dot = event.target.closest('[data-promo-dot]');
      if (!dot) return;
      showPromo(Number(dot.dataset.promoDot));
      startPromo();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopPromo(); else startPromo();
    });
    showPromo(0);
    startPromo();
  }

  /* ── card discount example ──────────────────────────── */
  const rate = $('#rate');
  if (rate) {
    const label = $('[data-rate-label]');
    const example = $('[data-card-example]');
    const base = 19690;
    rate.addEventListener('change', function () {
      const value = Number(rate.value);
      if (label) label.textContent = value + '%';
      if (example) example.textContent = C.won(Math.round(base * (1 - value / 100)));
    });
  }

  /* ── floor plan + category list ─────────────────────── */
  const zones = $$('.zone[data-zone]');
  const catRows = $$('.cat-row[data-zone]');
  const planGroups = $$('[data-plan]');

  function activateZone(zone) {
    zones.forEach(function (z) { z.classList.toggle('is-active', z.dataset.zone === zone); });
    catRows.forEach(function (row) { row.classList.toggle('is-active', row.dataset.zone === zone); });
    planGroups.forEach(function (g) { g.classList.toggle('is-active', g.dataset.plan === zone); });
  }

  zones.forEach(function (zone) {
    zone.addEventListener('click', function () { activateZone(zone.dataset.zone); });
    zone.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateZone(zone.dataset.zone);
      }
    });
  });
  catRows.forEach(function (row) {
    row.addEventListener('click', function () { activateZone(row.dataset.zone); });
    row.addEventListener('mouseenter', function () { activateZone(row.dataset.zone); });
    row.addEventListener('focus', function () { activateZone(row.dataset.zone); });
  });
  if (catRows.length) activateZone('tv');

  /* ── consultation form ──────────────────────────────── */
  const form = $('[data-consult-form]');
  const success = $('[data-form-success]');
  if (form && success) {
    const nameEl = $('[data-success-name]', success);
    const summaryEl = $('[data-success-summary]', success);
    const reset = $('[data-reset-form]', success);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const fields = form.elements;
      const name = fields.name.value.trim();
      const phone = fields.phone.value.replace(/[^0-9]/g, '');
      const consent = fields.consent.checked;
      let valid = true;

      [fields.name, fields.phone].forEach(function (input) { input.classList.remove('field-error'); });
      if (!name) { fields.name.classList.add('field-error'); valid = false; }
      if (!/^0[0-9]{8,10}$/.test(phone)) { fields.phone.classList.add('field-error'); valid = false; }
      if (!consent) { valid = false; }
      if (!valid) {
        if (!consent) {
          fields.consent.focus();
        } else if (!name) {
          fields.name.focus();
        } else {
          fields.phone.focus();
        }
        return;
      }

      const rooms = Math.max(1, Number(fields.rooms.value) || 1);
      const interestText = fields.interest.options[fields.interest.selectedIndex].text;
      if (nameEl) nameEl.textContent = name;
      if (summaryEl) {
        summaryEl.innerHTML = '<b>' + rooms + '실</b> · ' + interestText + ' · ' + esc(fields.hotel.value.trim() || '숙소명 미입력') + '<br>담당자가 설치 환경과 렌탈 심사·할인 조건을 확인한 뒤 연락드립니다.';
      }

      try {
        const key = 'mosol.consultations';
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        list.unshift({
          name: name, phone: phone, hotel: fields.hotel.value.trim(),
          rooms: rooms, interest: fields.interest.value, at: new Date().toISOString()
        });
        localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
      } catch (err) { /* storage unavailable */ }

      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });

    if (reset) {
      reset.addEventListener('click', function () {
        form.reset();
        fields.rooms.value = '30';
        form.hidden = false;
        success.hidden = true;
        form.elements.name.focus();
      });
    }
  }
})();
