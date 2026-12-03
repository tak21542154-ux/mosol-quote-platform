/* 모두의 솔루션 — 견적 정규화 엔진
 * 렌탈사별로 다른 약정기간·카드할인·설치비·페이백을
 * 같은 기준(월 부담, 60개월 총액, 객실당 비용)으로 변환합니다.
 */
(function () {
  const R = window.RENTAL_DATA;
  const P = window.PLATFORM_DATA;

  function clamp(value, min, max) {
    const n = Number(value);
    if (!isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function round(n) {
    return Math.round(Number(n) || 0);
  }

  function format(n) {
    return round(n).toLocaleString('ko-KR');
  }

  function won(n) {
    return typeof n === 'number' ? format(n) + '원' : '상담';
  }

  function vendorById(id) {
    return R.vendors.find(function (v) { return v.id === id; }) || R.vendors[0];
  }

  function packageById(id) {
    return R.packages[id] || R.packages.open;
  }

  function productBase(product) {
    if (!product) return 0;
    if (typeof product.price === 'number' && product.price > 0) return product.price;
    return R.productBase[product.cat] || 0;
  }

  function allocate(items, total) {
    const rows = items.map(function (item) {
      return { label: item.label, monthly: round(total * item.weight) };
    });
    const sum = rows.reduce(function (acc, row) { return acc + row.monthly; }, 0);
    if (rows.length) rows[rows.length - 1].monthly += total - sum;
    return rows;
  }

  function normalize(quote, term) {
    const months = term || quote.term;
    const customerTco = quote.consult ? null : quote.cardMonthly * months + quote.install;
    const netTco = quote.consult ? null : customerTco - quote.payback;
    return Object.assign({}, quote, {
      term: months,
      customerTco: customerTco,
      netTco: netTco,
      effectiveMonthly: quote.consult ? null : round(netTco / months),
      perRoom: quote.consult ? null : round(netTco / (quote.rooms * months)),
      paybackRatio: quote.consult || !customerTco ? 0 : quote.payback / customerTco
    });
  }

  function buildPackageQuote(vendor, opts) {
    const pkg = packageById(opts.packageId);
    const term = Number(opts.term) || 60;
    const rooms = Math.max(1, Number(opts.rooms) || pkg.baseRooms);
    const cardRate = clamp(opts.cardRate === undefined ? 0.07 : opts.cardRate, 0, 0.15);
    const factor = (vendor.terms && vendor.terms[term]) || 1;
    const baseMonthly = pkg.baseMonthly * rooms / pkg.baseRooms;
    const monthly = round(baseMonthly * factor);
    const cardMonthly = round(monthly * (1 - cardRate));
    const install = round((vendor.installPerRoom || 0) * rooms);
    const payback = round(monthly * term * (vendor.paybackRate || 0));
    const baselineTco = round(baseMonthly * term);
    const quote = {
      id: 'pkg-' + vendor.id + '-' + term,
      kind: 'package',
      vendorId: vendor.id,
      vendorLabel: vendor.label,
      packageId: pkg.id,
      packageLabel: pkg.label,
      rooms: rooms,
      term: term,
      cardRate: cardRate,
      management: vendor.management,
      managementLabel: vendor.managementLabel,
      coverage: vendor.coverage,
      asHours: vendor.asHours,
      installDays: vendor.installDays,
      minRooms: vendor.minRooms,
      validUntil: vendor.validUntil,
      note: vendor.note,
      monthly: monthly,
      cardMonthly: cardMonthly,
      install: install,
      deposit: 0,
      payback: payback,
      baselineTco: baselineTco,
      items: allocate(pkg.items, monthly)
    };
    const normalized = normalize(quote, term);
    normalized.savings = baselineTco - normalized.customerTco;
    normalized.savingsPct = baselineTco ? normalized.savings / baselineTco : 0;
    return normalized;
  }

  function buildProductQuote(vendor, product, opts) {
    const term = Number(opts.term) || 60;
    const cardRate = clamp(opts.cardRate === undefined ? 0.07 : opts.cardRate, 0, 0.15);
    const base = productBase(product);
    if (!base) {
      return normalize({
        id: 'product-' + vendor.id + '-' + term,
        kind: 'product',
        vendorId: vendor.id,
        vendorLabel: vendor.label,
        productId: product.id,
        term: term,
        cardRate: cardRate,
        management: vendor.management,
        managementLabel: vendor.managementLabel,
        coverage: vendor.coverage,
        asHours: vendor.asHours,
        installDays: vendor.installDays,
        minRooms: vendor.minRooms,
        validUntil: vendor.validUntil,
        note: vendor.note,
        monthly: null,
        cardMonthly: null,
        install: 0,
        deposit: 0,
        payback: 0,
        baselineTco: 0,
        items: [],
        consult: true
      }, term);
    }
    const factor = (vendor.terms && vendor.terms[term]) || 1;
    const monthly = round(base * factor);
    const cardMonthly = round(monthly * (1 - cardRate));
    const install = round(vendor.productInstall || 0);
    const payback = round(monthly * term * (vendor.paybackRate || 0));
    const baselineTco = round(base * term);
    const quote = {
      id: 'product-' + vendor.id + '-' + term,
      kind: 'product',
      vendorId: vendor.id,
      vendorLabel: vendor.label,
      productId: product.id,
      term: term,
      cardRate: cardRate,
      management: vendor.management,
      managementLabel: vendor.managementLabel,
      coverage: vendor.coverage,
      asHours: vendor.asHours,
      installDays: vendor.installDays,
      minRooms: vendor.minRooms,
      validUntil: vendor.validUntil,
      note: vendor.note,
      monthly: monthly,
      cardMonthly: cardMonthly,
      install: install,
      deposit: 0,
      payback: payback,
      baselineTco: baselineTco,
      items: [{ label: product.catLabel || '상품', monthly: monthly }]
    };
    const normalized = normalize(quote, term);
    normalized.savings = baselineTco - normalized.customerTco;
    normalized.savingsPct = baselineTco ? normalized.savings / baselineTco : 0;
    return normalized;
  }

  function packageQuotes(opts) {
    const management = opts.management || 'all';
    return R.vendors
      .filter(function (v) { return management === 'all' || v.management === management; })
      .map(function (v) { return buildPackageQuote(v, opts); });
  }

  function productQuotes(product, opts) {
    return R.vendors.map(function (v) { return buildProductQuote(v, product, opts); });
  }

  function rank(quotes, basis) {
    const key = basis === 'net' ? 'netTco' : 'customerTco';
    return quotes.slice().sort(function (a, b) {
      if (a.consult && !b.consult) return 1;
      if (b.consult && !a.consult) return -1;
      return (a[key] || 0) - (b[key] || 0);
    });
  }

  function average(quotes, key) {
    const usable = quotes.filter(function (q) { return typeof q[key] === 'number'; });
    if (!usable.length) return 0;
    return round(usable.reduce(function (sum, q) { return sum + q[key]; }, 0) / usable.length);
  }

  function cheapest(quotes, basis) {
    return rank(quotes, basis)[0] || null;
  }

  window.QuoteEngine = {
    vendorById: vendorById,
    packageById: packageById,
    productBase: productBase,
    buildPackageQuote: buildPackageQuote,
    buildProductQuote: buildProductQuote,
    packageQuotes: packageQuotes,
    productQuotes: productQuotes,
    normalize: normalize,
    rank: rank,
    cheapest: cheapest,
    average: average,
    format: format,
    won: won,
    clamp: clamp,
    round: round
  };
})();
