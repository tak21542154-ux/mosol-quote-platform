/* 모두의 솔루션 B2B — platform.js */
(function () {
  const D = window.PLATFORM_DATA;
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  const grid = $('[data-catalog-grid]');
  const filterRow = $('[data-filter-row]');
  const countEl = $('[data-catalog-count]');
  const moreBtn = $('[data-catalog-more]');
  const basket = new Map();
  let activeFilter = 'all';
  let showAll = false;

  const featuredOrder = ['linen-set', 'mattress', 'chp7211n', 'tv65', 'lg500', 'fire-ins', 'towel', 'washer'];

  function filteredProducts() {
    const list = D.products.filter(function (p) { return activeFilter === 'all' || p.cat === activeFilter; });
    if (activeFilter !== 'all') return list;
    return list.slice().sort(function (a, b) {
      const ai = featuredOrder.indexOf(a.id);
      const bi = featuredOrder.indexOf(b.id);
      if (ai === -1 && bi === -1) return D.products.indexOf(a) - D.products.indexOf(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }

  function mediaMarkup(p) {
    if (!p.image) {
      return '<div class="product-media is-service">' +
        '<span class="service-mark"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(p.icon || 'shield') + '"></use></svg></span>' +
        '<span class="product-badge is-dark">' + esc(p.badge || 'B2B') + '</span>' +
      '</div>';
    }
    return '<div class="product-media ' + (p.photo ? 'is-photo' : 'is-cutout') + '">' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      '<span class="product-badge' + (p.cat === 'insurance' ? ' is-dark' : '') + '">' + esc(p.badge || p.catLabel) + '</span>' +
    '</div>';
  }

  function productMarkup(p) {
    const isAdded = basket.has(p.id);
    const href = 'product.html?id=' + encodeURIComponent(p.id);
    return '<article class="product-card" data-product="' + esc(p.id) + '">' +
      '<a class="product-media-link" href="' + href + '" aria-label="' + esc(p.name) + ' 상세 보기">' + mediaMarkup(p) + '</a>' +
      '<div class="product-body">' +
        '<span class="product-cat">' + esc(p.catLabel) + '</span>' +
        '<h3><a class="product-title-link" href="' + href + '">' + esc(p.name) + '</a></h3>' +
        '<p>' + esc(p.desc) + '</p>' +
        '<div class="product-price"><span>' + (p.price === null ? 'B2B 상담' : '월 렌탈·이용') + '<b>' + esc(p.priceLabel) + '</b></span><small>' + esc(p.note) + '</small></div>' +
        '<div class="product-actions"><span class="product-mode">' + esc(p.mode) + '</span>' +
          '<div class="product-action-btns">' +
            '<a class="detail-link" href="' + href + '">상세</a>' +
            '<button class="add-btn' + (isAdded ? ' is-added' : '') + '" type="button" data-add-product="' + esc(p.id) + '" aria-pressed="' + isAdded + '">' +
              (isAdded ? '담김' : (p.cat === 'insurance' ? '상담 담기' : '견적 담기')) +
              ' <svg class="ico" aria-hidden="true"><use href="#i-' + (isAdded ? 'check' : 'plus') + '"></use></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderFilters() {
    if (!filterRow) return;
    filterRow.innerHTML = D.categories.map(function (cat) {
      return '<button class="filter' + (cat.id === activeFilter ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (cat.id === activeFilter) + '" data-filter="' + esc(cat.id) + '">' + esc(cat.label) + '</button>';
    }).join('');
  }

  function renderCatalog() {
    if (!grid) return;
    const list = filteredProducts();
    const visible = showAll ? list : list.slice(0, 8);
    grid.innerHTML = visible.map(productMarkup).join('');
    if (countEl) countEl.textContent = String(list.length);
    if (moreBtn) {
      moreBtn.hidden = list.length <= 8;
      moreBtn.innerHTML = showAll ? '접기 <svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg>' : '상품 더보기 <svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>';
    }
    renderFilters();
  }

  function setFilter(id) {
    activeFilter = id;
    showAll = false;
    renderCatalog();
  }

  if (filterRow) {
    filterRow.addEventListener('click', function (event) {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      setFilter(button.dataset.filter);
    });
  }

  if (grid) {
    grid.addEventListener('click', function (event) {
      const button = event.target.closest('[data-add-product]');
      if (!button) return;
      const product = D.products.find(function (p) { return p.id === button.dataset.addProduct; });
      if (!product) return;
      if (basket.has(product.id)) basket.delete(product.id);
      else basket.set(product.id, product);
      renderCatalog();
      updateBasket();
    });
  }

  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      showAll = !showAll;
      renderCatalog();
    });
  }

  /* navigation filter links */
  $$('[data-filter-link]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      const filter = link.dataset.filterLink;
      if (!filter || !$('#catalog')) return;
      event.preventDefault();
      setFilter(filter);
      closeMega();
      closeMobile();
      $('#catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* quote basket */
  const quoteBar = $('[data-quote-bar]');
  const quoteBackdrop = $('[data-quote-backdrop]');
  const quoteModal = $('[data-quote-modal]');
  const quoteContent = $('[data-quote-content]');
  const quoteSuccess = $('[data-quote-success]');
  const basketList = $('[data-basket-list]');

  function basketItems() { return Array.from(basket.values()); }

  function updateBasket() {
    const items = basketItems();
    if (quoteBar) {
      quoteBar.hidden = items.length === 0;
      document.body.classList.toggle('has-quote-bar', items.length > 0);
      const count = $('[data-basket-count]', quoteBar);
      const preview = $('[data-basket-preview]', quoteBar);
      if (count) count.textContent = String(items.length);
      if (preview) preview.textContent = items.length ? items.map(function (p) { return p.name; }).join(' · ') : '상품을 담아 B2B 견적을 요청하세요.';
    }
    if (basketList) {
      basketList.innerHTML = items.length ? items.map(function (p) {
        return '<div class="basket-item"><span><b>' + esc(p.name) + '</b> <span>· ' + esc(p.catLabel) + '</span></span><button type="button" data-remove-basket="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 삭제">×</button></div>';
      }).join('') : '<p class="catalog-note">담은 상품 없이 상담을 요청할 수 있습니다.</p>';
    }
  }

  function openQuote() {
    if (!quoteModal) return;
    updateBasket();
    if (quoteContent) quoteContent.hidden = false;
    if (quoteSuccess) quoteSuccess.classList.remove('is-on');
    quoteModal.hidden = false;
    if (quoteBackdrop) quoteBackdrop.hidden = false;
    document.body.classList.add('no-scroll');
    const close = $('[data-close-quote]', quoteModal);
    if (close) close.focus();
  }

  function closeQuote() {
    if (quoteModal) quoteModal.hidden = true;
    if (quoteBackdrop) quoteBackdrop.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  $$('[data-open-quote]').forEach(function (button) { button.addEventListener('click', openQuote); });
  $$('[data-close-quote]').forEach(function (button) { button.addEventListener('click', closeQuote); });
  if (quoteBackdrop) quoteBackdrop.addEventListener('click', closeQuote);
  if (quoteModal) {
    quoteModal.addEventListener('click', function (event) {
      const remove = event.target.closest('[data-remove-basket]');
      if (remove) {
        basket.delete(remove.dataset.removeBasket);
        updateBasket();
        renderCatalog();
      }
    });
  }

  const clear = $('[data-basket-clear]');
  if (clear) clear.addEventListener('click', function () {
    basket.clear();
    updateBasket();
    renderCatalog();
  });

  const quoteForm = $('[data-quote-form]');
  if (quoteForm) {
    quoteForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!quoteForm.reportValidity()) return;
      if (quoteContent) quoteContent.hidden = true;
      if (quoteSuccess) quoteSuccess.classList.add('is-on');
      quoteModal.scrollTop = 0;
    });
  }

  /* mega + mobile nav */
  const mega = $('[data-mega]');
  const megaToggle = $('[data-mega-toggle]');
  const mobile = $('[data-mobile-nav]');
  const mobileToggle = $('[data-mobile-toggle]');

  function closeMega() {
    if (mega) mega.hidden = true;
    if (megaToggle) megaToggle.setAttribute('aria-expanded', 'false');
  }
  function closeMobile() {
    if (mobile) mobile.classList.remove('is-open');
    if (mobileToggle) {
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.setAttribute('aria-label', '메뉴 열기');
    }
  }
  if (megaToggle && mega) {
    megaToggle.addEventListener('click', function () {
      const opened = mega.hidden;
      mega.hidden = !opened;
      megaToggle.setAttribute('aria-expanded', String(opened));
    });
  }
  if (mobileToggle && mobile) {
    mobileToggle.addEventListener('click', function () {
      const opened = mobile.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(opened));
      mobileToggle.setAttribute('aria-label', opened ? '메뉴 닫기' : '메뉴 열기');
    });
  }
  document.addEventListener('click', function (event) {
    if (!event.target.closest('.p-header')) closeMega();
    if (mobile && mobile.classList.contains('is-open') && !event.target.closest('.mobile-nav') && !event.target.closest('[data-mobile-toggle]')) closeMobile();
  });
  if (mega) {
    mega.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMega();
    });
  }
  if (mobile) {
    mobile.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMobile();
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeMega(); closeMobile(); closeQuote(); }
  });

  /* render */
  renderCatalog();
  updateBasket();

  /* smooth anchor offset is handled by CSS scroll-padding */
})();
