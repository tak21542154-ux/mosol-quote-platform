/* 모두의 솔루션 — 상품 상세 */
(function () {
  const P = window.PLATFORM_DATA;
  const S = window.PRODUCT_SPECS;
  const E = window.QuoteEngine;
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  const params = new URLSearchParams(window.location.search);
  const product = P.products.find(function (p) { return p.id === params.get('id'); }) || P.products[0];
  const state = { term: 60, cardRate: 0.07 };
  let spec = null;

  function specFor(p) {
    const base = (S.categories && S.categories[p.cat]) || (S.categories && S.categories.appliance) || {};
    const over = (S.products && S.products[p.id]) || {};
    return {
      headline: over.headline || base.headline || p.desc,
      chips: over.chips || base.chips || [p.badge, p.mode],
      highlights: over.highlights || base.highlights || [],
      specs: over.specs || base.specs || [],
      includes: over.includes || base.includes || [],
      notes: over.notes || base.notes || [],
      faq: over.faq || base.faq || []
    };
  }

  const GALLERY = {
    appliance: [
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 적용', caption: '객실 동선과 인테리어 톤에 맞춰 배치합니다.' },
      { image: 'assets/img/lobby.jpg', label: 'PUBLIC', title: '공용 공간', caption: '라운지·공용시설까지 같은 기준으로 맞춥니다.' },
      { image: 'assets/img/room-10.jpg', label: 'DETAIL', title: '제품 디테일', caption: '모델·색상·설치 조건은 상담에서 확정합니다.' }
    ],
    bedding: [
      { image: 'assets/img/linen-bed.jpg', label: 'BED', title: '객실 적용', caption: '침대 규격과 객실 등급에 맞춰 세팅합니다.' },
      { image: 'assets/img/towel.jpg', label: 'TOWEL', title: '욕실 구성', caption: '배스·핸드·페이스 타월을 함께 구성합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 톤', caption: '객실 인테리어와 어울리는 색상으로 제안합니다.' }
    ],
    mattress: [
      { image: 'assets/img/mattress.jpg', label: 'MATTRESS', title: '제품 디테일', caption: '등급별 스프링·쿠션감을 비교합니다.' },
      { image: 'assets/img/room-suite.jpg', label: 'SUITE', title: '스위트 적용', caption: '객실 등급에 따라 라인업을 나눕니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 적용', caption: '침대 프레임·객실 규격을 함께 확인합니다.' }
    ],
    telecom: [
      { image: 'assets/img/router.jpg', label: 'NETWORK', title: '회선 장비', caption: '객실 수에 맞춰 회선과 AP를 설계합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 Wi-Fi', caption: '객실·프런트·공용 구역을 함께 점검합니다.' },
      { image: 'assets/img/lobby.jpg', label: 'PUBLIC', title: '공용 구역', caption: '로비·라운지의 Wi-Fi 음영을 확인합니다.' }
    ],
    insurance: [
      { image: 'assets/img/lobby.jpg', label: 'RISK', title: '시설 리스크', caption: '건물·시설·집기 리스크를 점검합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 리스크', caption: '투숙객 배상·시설 손해를 함께 봅니다.' },
      { image: 'assets/img/room-suite.jpg', label: 'CONSULT', title: '보장 상담', caption: '보험사별 보장·면책 조건을 비교합니다.' }
    ],
    operating: [
      { image: 'assets/img/towel.jpg', label: 'LINEN', title: '린넨 운영', caption: '수거·세탁·재고관리 주기를 설계합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 운영', caption: '객실 교체·보수 요청을 한 창구로 모읍니다.' },
      { image: 'assets/img/lobby.jpg', label: 'PUBLIC', title: '공용 운영', caption: '공용 공간 운영까지 범위를 확장합니다.' }
    ],
    amenity: [
      { image: 'assets/img/towel.jpg', label: 'AMENITY', title: '객실 어메니티', caption: '객실 등급에 맞춰 구성을 제안합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'ROOM', title: '객실 적용', caption: '객실 동선과 소모품 위치를 확인합니다.' },
      { image: 'assets/img/linen-bed.jpg', label: 'PACKAGE', title: '패키지 디자인', caption: '숙소 로고·패키지 디자인을 적용할 수 있습니다.' }
    ],
    fb: [
      { image: 'assets/img/lobby.jpg', label: 'LOUNGE', title: '라운지 운영', caption: '로비·라운지 동선에 맞춰 메뉴를 구성합니다.' },
      { image: 'assets/img/hotel-room.jpg', label: 'BREAKFAST', title: '조식 운영', caption: '객실 수·투숙률에 맞춰 운영 방식을 정합니다.' },
      { image: 'assets/img/room-suite.jpg', label: 'SERVICE', title: '서비스 설계', caption: '인력·원가·메뉴를 함께 설계합니다.' }
    ]
  };

  function media(p) {
    if (!p.image) {
      return '<div class="pd-image is-service">' +
        '<span class="pd-service-mark"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(p.icon || 'shield') + '"></use></svg></span>' +
        '<span class="pd-image-badge">' + esc(p.badge || p.catLabel) + '</span>' +
      '</div>';
    }
    return '<div class="pd-image ' + (p.photo ? 'is-photo' : 'is-cutout') + '">' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' +
      '<span class="pd-image-badge">' + esc(p.badge || p.catLabel) + '</span>' +
    '</div>';
  }

  function quotes() {
    return E.productQuotes(product, state);
  }

  function renderHero() {
    const best = E.cheapest(quotes(), 'customer');
    document.title = product.name + ' | 모두의 솔루션';
    const crumb = $('#pdCrumb');
    if (crumb) crumb.textContent = product.name;
    const cat = $('#pdCat');
    if (cat) cat.textContent = product.catLabel + ' · ' + product.mode;
    const title = $('#pdTitle');
    if (title) title.textContent = product.name;
    const desc = $('#pdDesc');
    if (desc) desc.textContent = product.desc;
    const image = $('#pdImage');
    if (image) image.outerHTML = media(product).replace('<div class="pd-image', '<div id="pdImage" class="pd-image');
    const chips = $('#pdChips');
    if (chips) chips.innerHTML = (spec.chips || []).map(function (chip) { return '<span>' + esc(chip) + '</span>'; }).join('');

    const price = $('#pdPrice');
    const note = $('#pdPriceNote');
    const badge = $('#pdBestBadge');
    if (price && note && badge) {
      if (best && !best.consult) {
        price.textContent = E.format(best.cardMonthly) + '원';
        note.innerHTML = E.won(best.customerTco) + ' / ' + best.term + '개월<br>' + esc(best.managementLabel) + ' · AS ' + best.asHours + '시간';
        badge.textContent = '최저가';
      } else {
        price.textContent = '상담 견적';
        note.textContent = '렌탈사별 조건 비교 후 안내합니다.';
        badge.textContent = '상담';
      }
    }

    const quick = $('#pdQuick');
    if (quick) {
      quick.innerHTML = (spec.specs || []).slice(0, 4).map(function (item) {
        return '<div><dt>' + esc(item.label) + '</dt><dd>' + esc(item.value) + '</dd></div>';
      }).join('');
    }

    const quoteLink = $('#pdQuoteLink');
    if (quoteLink) quoteLink.href = 'quote.html?product=' + encodeURIComponent(product.id);
    const stickyLink = $('#pdStickyLink');
    if (stickyLink) stickyLink.href = 'quote.html?product=' + encodeURIComponent(product.id);
  }

  function galleryFor(p) {
    const base = GALLERY[p.cat] || GALLERY.appliance;
    const items = base.map(function (item) { return Object.assign({}, item); });
    if (p.image && !items.some(function (item) { return item.image === p.image; })) {
      items[2] = {
        image: p.image,
        label: 'PRODUCT',
        title: '제품 디테일',
        caption: '모델·색상·설치 조건은 상담에서 확정합니다.',
        contain: !p.photo
      };
    }
    return items;
  }

  function renderGallery() {
    const box = $('#pdGallery');
    if (!box) return;
    box.innerHTML = galleryFor(product).map(function (item) {
      return '<article class="pd-detail-card' + (item.contain ? ' is-contain' : '') + '">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy">' +
        '<div class="pd-detail-copy"><span>' + esc(item.label) + '</span><b>' + esc(item.title) + '</b><p>' + esc(item.caption) + '</p></div>' +
      '</article>';
    }).join('');
  }

  function renderHighlights() {
    const headline = $('#pdHeadline');
    if (headline) headline.textContent = spec.headline;
    const box = $('#pdHighlights');
    if (!box) return;
    box.innerHTML = (spec.highlights || []).map(function (item, index) {
      return '<article class="pd-highlight"><span>0' + (index + 1) + '</span><b>' + esc(item.title) + '</b><p>' + esc(item.body) + '</p></article>';
    }).join('');
  }

  function renderSpecs() {
    const table = $('#pdSpecs');
    if (table) {
      table.innerHTML = (spec.specs || []).map(function (item) {
        return '<div class="pd-spec-row"><dt>' + esc(item.label) + '</dt><dd>' + esc(item.value) + '</dd></div>';
      }).join('');
    }
    const points = $('#pdSpecPoints');
    if (points) {
      const list = (spec.includes || []).slice(0, 5);
      points.innerHTML = list.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    }
  }

  function quoteRow(label, values) {
    return '<tr><th scope="row">' + esc(label) + '</th>' + values.map(function (value) { return '<td>' + value + '</td>'; }).join('') + '</tr>';
  }

  function renderQuotes() {
    const list = quotes();
    const ranked = E.rank(list, 'customer');
    const best = ranked[0] || null;
    const termButtons = $('#pdTermButtons');
    if (termButtons) {
      termButtons.querySelectorAll('[data-term]').forEach(function (button) {
        button.classList.toggle('is-active', Number(button.dataset.term) === state.term);
      });
    }
    const cardOut = $('#pdCardOut');
    if (cardOut) cardOut.textContent = Math.round(state.cardRate * 100) + '%';

    const bestBox = $('#pdBestQuote');
    if (bestBox) {
      if (best && !best.consult) {
        bestBox.innerHTML =
          '<div>' +
            '<span class="cmp-best-kicker">AUTO-SELECTED BEST · ' + esc(best.vendorLabel) + '</span>' +
            '<h3>이 상품의 최저가는<br><em>' + esc(best.vendorLabel) + '</em>입니다.</h3>' +
            '<p>고객 부담 총액 기준으로 자동 선택했습니다. 페이백은 별도 수익으로 표시합니다.</p>' +
            '<div class="pd-best-meta">' +
              '<span>' + state.term + '개월</span>' +
              '<span>' + esc(best.managementLabel) + '</span>' +
              '<span>AS ' + best.asHours + '시간</span>' +
              '<span>설치 ' + best.installDays + '일</span>' +
              '<span>유효 ' + esc(best.validUntil) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="pd-best-price">' +
            '<span>카드 적용 월 렌탈료</span>' +
            '<b>' + E.format(best.cardMonthly) + '원</b>' +
            '<small>' + E.won(best.customerTco) + ' / ' + state.term + '개월<br>예상 페이백 ' + E.won(best.payback) + '</small>' +
          '</div>';
      } else {
        bestBox.innerHTML = '<div><span class="cmp-best-kicker">CONSULTATION</span><h3>이 상품은<br><em>상담 견적</em>으로 안내합니다.</h3><p>보장·설치 조건에 따라 가격이 달라져 자동 비교 대신 상담으로 확정합니다.</p></div><div class="pd-best-price"><span>견적 방식</span><b>상담</b><small>렌탈사·보험사 조건 확인</small></div>';
      }
    }

    const table = $('#pdQuotes');
    if (table) {
      const heads = ranked.map(function (q, index) {
        return '<th scope="col">' + esc(q.vendorLabel) + (index === 0 && !q.consult ? '<span class="pd-best-dot">최저가</span>' : '') + '</th>';
      }).join('');
      const values = function (fn) { return ranked.map(fn); };
      const rows = [
        quoteRow('월 렌탈료', values(function (q) { return q.consult ? '상담' : E.won(q.monthly); })),
        quoteRow('카드 적용 월', values(function (q) { return q.consult ? '상담' : E.won(q.cardMonthly); })),
        quoteRow('총액', values(function (q) { return q.consult ? '상담' : E.won(q.customerTco); })),
        quoteRow('페이백', values(function (q) { return q.consult ? '—' : E.won(q.payback); })),
        quoteRow('관리', values(function (q) { return esc(q.managementLabel); })),
        quoteRow('AS', values(function (q) { return q.asHours + '시간'; })),
        quoteRow('설치', values(function (q) { return q.installDays + '일'; })),
        quoteRow('상담', values(function (q) { return '<a class="pd-select" href="quote.html?product=' + encodeURIComponent(product.id) + '">상담</a>'; }))
      ].join('');
      table.innerHTML = '<table class="pd-table"><thead><tr><th scope="col">항목</th>' + heads + '</tr></thead><tbody>' + rows + '</tbody></table>';
      const first = table.querySelector('tbody tr');
      if (first) first.classList.add('is-best');
    }

    const stickyPrice = $('#pdStickyPrice');
    if (stickyPrice) stickyPrice.textContent = best && !best.consult ? E.won(best.cardMonthly) : '상담';
  }

  function renderTerms() {
    const box = $('#pdTerms');
    if (!box) return;
    const best = E.cheapest(quotes(), 'customer');
    const rows = [
      ['약정 기간', state.term + '개월'],
      ['관리 방식', best ? best.managementLabel : '상담'],
      ['설치', best ? best.installDays + '일 리드타임' : '현장 실사'],
      ['AS', best ? best.asHours + '시간 응답' : '렌탈사 서비스망'],
      ['소유권', '계약 종료 후 이전 (조건)'],
      ['유효기간', best ? best.validUntil : '상담 시 확정'],
      ['결제', '월 렌탈료 · 세금계산서']
    ];
    box.innerHTML = rows.map(function (row) {
      return '<div class="pd-term-row"><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
    }).join('');
  }

  function renderFaq() {
    const box = $('#pdFaq');
    if (!box) return;
    box.innerHTML = (spec.faq || []).map(function (item) {
      return '<details><summary>' + esc(item.q) + '</summary><p>' + esc(item.a) + '</p></details>';
    }).join('');
  }

  function renderRelated() {
    const box = $('#pdRelated');
    if (!box) return;
    const same = P.products.filter(function (p) { return p.id !== product.id && p.cat === product.cat; });
    const fallback = P.products.filter(function (p) { return p.id !== product.id; });
    const list = (same.length ? same : fallback).slice(0, 4);
    box.innerHTML = list.map(function (p) {
      return '<a class="pd-related-card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
        '<span>' + esc(p.catLabel) + '</span>' +
        '<b>' + esc(p.name) + '</b>' +
        '<small>' + esc(p.priceLabel || '상담 견적') + '</small>' +
      '</a>';
    }).join('');
  }

  function render() {
    spec = specFor(product);
    renderHero();
    renderHighlights();
    renderGallery();
    renderSpecs();
    renderQuotes();
    renderTerms();
    renderFaq();
    renderRelated();
  }

  function bindSticky() {
    const sticky = $('#pdSticky');
    if (!sticky) return;
    const toggle = function () {
      sticky.classList.toggle('is-visible', window.scrollY > 560);
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  function bind() {
    const terms = $('#pdTermButtons');
    if (terms) {
      terms.addEventListener('click', function (event) {
        const button = event.target.closest('[data-term]');
        if (!button) return;
        state.term = Number(button.dataset.term) || 60;
        render();
      });
    }
    const card = $('#pdCard');
    if (card) {
      card.addEventListener('input', function () {
        state.cardRate = Math.max(0, Math.min(15, Number(card.value) || 0)) / 100;
        render();
      });
    }
  }

  bind();
  bindSticky();
  render();
})();
