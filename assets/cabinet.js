/* 모두의 캐비닛 — 스토어 + CMS 자동발주 엔진 */
(function () {
  'use strict';

  const D = window.CABINET_DATA;
  if (!D) return;

  const PRODUCTS = D.products;
  const CATS = D.categories;
  const P_BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const CAT_BY_ID = Object.fromEntries(CATS.map(c => [c.id, c]));
  const PROP_DEFS = D.properties;
  const KITS = D.kits;
  const STORAGE_KEY = 'modu-cabinet-v1';
  const WON = new Intl.NumberFormat('ko-KR');

  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const won = n => WON.format(Math.max(0, Math.round(n))) + '원';
  const num = n => WON.format(Math.max(0, Math.round(n)));
  const round1 = n => Math.round(n * 10) / 10;
  const objParticle = word => {
    const c = String(word || '').charCodeAt(String(word || '').length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return ((c - 0xAC00) % 28) ? '을' : '를';
    return '을';
  };
  const fmtQty = n => {
    const v = Math.max(0, round1(n));
    return Math.abs(v - Math.round(v)) < 0.05 ? WON.format(Math.round(v)) : v.toFixed(1);
  };
  const nowTime = () => {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  };
  const dateCode = d => {
    const x = d || new Date();
    return String(x.getFullYear()).slice(2) + String(x.getMonth() + 1).padStart(2, '0') + String(x.getDate()).padStart(2, '0');
  };
  const addDays = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return (d.getMonth() + 1) + '/' + d.getDate();
  };
  const relative = ts => {
    if (!ts) return '동기화 전';
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return m + '분 전';
    const h = Math.floor(m / 60);
    if (h < 24) return h + '시간 전';
    return Math.floor(h / 24) + '일 전';
  };

  /* ── product artwork ─────────────────────────────────────────── */
  const ART = {
    amenity: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <rect x="108" y="118" width="54" height="126" rx="11" fill="#fff"/>
        <rect x="122" y="98" width="26" height="22" rx="4" fill="#111827" stroke="none"/>
        <rect x="118" y="148" width="34" height="46" rx="4" fill="#f4f0e9"/>
        <path d="M125 158h20" stroke="#e2231a" stroke-width="3"/>
        <path d="M125 168h14M125 176h18" stroke="#9aa1a9" stroke-width="2"/>
        <rect x="174" y="106" width="58" height="138" rx="12" fill="#fff"/>
        <path d="M192 88h10v18h-10z" fill="#111827" stroke="none"/>
        <path d="M202 88h22v7h-22z" fill="#111827" stroke="none"/>
        <rect x="184" y="146" width="38" height="54" rx="4" fill="#f4f0e9"/>
        <path d="M191 158h24" stroke="#e2231a" stroke-width="3"/>
        <circle cx="203" cy="180" r="5" fill="#e2231a" stroke="none"/>
        <rect x="246" y="140" width="50" height="104" rx="10" fill="#fff"/>
        <rect x="258" y="122" width="26" height="20" rx="3" fill="#e2231a" stroke="none"/>
        <rect x="254" y="168" width="34" height="40" rx="4" fill="#f4f0e9"/>
        <path d="M260 178h22" stroke="#111827" stroke-width="2"/>
        <rect x="308" y="176" width="62" height="68" rx="4" fill="#f4f0e9"/>
        <path d="M308 190h62" stroke="#111827" stroke-width="2"/>
        <path d="M316 202h24M316 210h18" stroke="#9aa1a9" stroke-width="2"/>
      </g>`,
    slippers: `
      <g transform="translate(4 10) rotate(-12 198 192)">
        <path d="M96 178c0-15 12-26 28-26h58c16 0 28 11 28 26v38c0 15-12 26-28 26h-58c-16 0-28-11-28-26z" fill="#fff" stroke="#cfc7ba" stroke-width="1.5"/>
        <path d="M106 190h94" stroke="#e2231a" stroke-width="13" stroke-linecap="round"/>
        <path d="M108 190h90" stroke="#fff" stroke-width="5" stroke-dasharray="4 5"/>
      </g>
      <g transform="translate(38 44) rotate(6 198 192)">
        <path d="M96 178c0-15 12-26 28-26h58c16 0 28 11 28 26v38c0 15-12 26-28 26h-58c-16 0-28-11-28-26z" fill="#fff" stroke="#cfc7ba" stroke-width="1.5"/>
        <path d="M106 190h94" stroke="#374151" stroke-width="13" stroke-linecap="round"/>
        <path d="M108 190h90" stroke="#fff" stroke-width="5" stroke-dasharray="4 5"/>
      </g>`,
    water: `
      <g stroke="#cfd8df" stroke-width="1.5">
        <rect x="170" y="94" width="60" height="150" rx="19" fill="#fbfdfe"/>
        <rect x="184" y="73" width="32" height="23" rx="4" fill="#2e6f9e" stroke="none"/>
        <path d="M170 146c20-12 40-12 60 0v64c0 10-8 18-18 18h-24c-10 0-18-8-18-18z" fill="#e8f3fa" stroke="none"/>
        <path d="M186 160h28" stroke="#2e6f9e" stroke-width="3"/>
        <path d="M188 174h20M192 181h12" stroke="#9eb6c6" stroke-width="2"/>
        <path d="M196 205c8-6 18-6 24 0" fill="none" stroke="#2e6f9e" stroke-width="2.4"/>
      </g>`,
    coffee: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M120 174h116v30c0 28-24 48-58 48s-58-20-58-48z" fill="#fff"/>
        <path d="M236 184h12c17 0 27 12 27 25s-10 25-27 25h-12" fill="none"/>
        <path d="M150 132h76v30c0 11-9 19-19 19h-38c-10 0-19-8-19-19z" fill="#111827" stroke="none"/>
        <path d="M154 132h68" stroke="#e2231a" stroke-width="7"/>
        <path d="M146 132h84" stroke="#cfc7ba"/>
        <path d="M164 112c-7-8 7-16 0-24M188 112c-7-8 7-16 0-24M212 112c-7-8 7-16 0-24" fill="none" stroke="#b9c3cc" stroke-width="2.2"/>
        <path d="M188 210h28" stroke="#e2231a" stroke-width="3"/>
      </g>`,
    toothbrush: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <g transform="rotate(-22 200 180)">
          <rect x="108" y="168" width="174" height="18" rx="9" fill="#fff"/>
          <rect x="256" y="160" width="40" height="34" rx="9" fill="#e2231a" stroke="none"/>
          <g fill="#fff" stroke="none"><rect x="260" y="158" width="6" height="10" rx="2"/><rect x="270" y="158" width="6" height="10" rx="2"/><rect x="280" y="158" width="6" height="10" rx="2"/><rect x="290" y="158" width="6" height="10" rx="2"/></g>
        </g>
        <rect x="93" y="216" width="138" height="38" rx="18" fill="#f4f0e9"/>
        <rect x="93" y="216" width="34" height="38" rx="18" fill="#111827" stroke="none"/>
        <path d="M136 229h64M136 240h46" stroke="#9aa1a9" stroke-width="2"/>
      </g>`,
    toilet: `
      <g stroke="#cfc7ba" stroke-width="1.4">
        <circle cx="218" cy="186" r="52" fill="#fff"/>
        <circle cx="218" cy="186" r="17" fill="#f4f0e9"/>
        <circle cx="145" cy="160" r="47" fill="#f4f0e9"/>
        <circle cx="145" cy="160" r="15" fill="#fff"/>
        <path d="M205 145c12-22 30-30 48-27 25 3 39 22 37 46-2 26-22 42-47 39-18-2-31-14-35-28" fill="none"/>
        <path d="M205 145c7 12 20 18 36 17" fill="none"/>
      </g>`,
    tissue: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M112 170h176v70c0 6-5 11-11 11H123c-6 0-11-5-11-11z" fill="#fff"/>
        <path d="M142 170c14-9 24-31 43-31 17 0 20 17 33 17 11 0 17-10 28-14 12-4 24 1 27 13l5 15z" fill="#f4f0e9"/>
        <path d="M112 198h176" stroke="#e2231a" stroke-width="9"/>
        <path d="M128 222h66M128 233h44" stroke="#9aa1a9" stroke-width="2"/>
      </g>`,
    laundry: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M131 128h138l-12 124c-1 7-7 12-14 12h-86c-7 0-13-5-14-12z" fill="#fff"/>
        <path d="M131 128c17 15 38 22 69 22s52-7 69-22" fill="none"/>
        <path d="M155 128c0-17 14-30 31-30h28c17 0 31 13 31 30" fill="none" stroke="#111827" stroke-width="3"/>
        <rect x="165" y="174" width="70" height="41" rx="4" fill="#f4f0e9"/>
        <path d="M176 187h48M176 198h32" stroke="#9aa1a9" stroke-width="2"/>
        <path d="M185 235c0 9 7 16 15 16s15-7 15-16" fill="none" stroke="#b9c3cc" stroke-width="2"/>
      </g>`,
    trash: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <rect x="124" y="144" width="118" height="92" rx="45" fill="#f4f0e9"/>
        <ellipse cx="183" cy="190" rx="23" ry="45" fill="#fff"/>
        <path d="M183 145v90" stroke="#e0dacf"/>
        <path d="M218 155c44 18 52 59 26 88-10 11-25 16-40 13" fill="#fff"/>
        <path d="M242 162c14 11 21 27 18 44" fill="none"/>
        <path d="M130 250c22 8 82 8 108 0" fill="none" stroke="#cfc7ba"/>
      </g>`,
    spray: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M165 120h70l9 124c2 12-7 23-19 23h-50c-12 0-21-11-19-23z" fill="#fff"/>
        <path d="M180 120V96h34v24" fill="#f4f0e9"/>
        <path d="M214 96h28v10h-28z" fill="#111827" stroke="none"/>
        <path d="M242 101h23v7h-23z" fill="#111827" stroke="none"/>
        <path d="M180 154h41v52h-41z" fill="#f4f0e9"/>
        <path d="M188 166h25M188 176h18" stroke="#9aa1a9" stroke-width="2"/>
        <path d="M188 190c8-5 17-5 25 0" fill="none" stroke="#e2231a" stroke-width="3"/>
        <path d="M240 73c10 3 16 12 16 23M247 64c14 5 22 17 23 32" fill="none" stroke="#b9c3cc" stroke-width="2"/>
      </g>`,
    gloves: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M117 154c0-7 5-12 12-12h52c7 0 12 5 12 12v30c0 23-17 42-38 42s-38-19-38-42z" fill="#fff"/>
        <path d="M124 146V94c0-7 6-12 12-12s12 5 12 12v50M148 146V82c0-7 6-12 12-12s12 5 12 12v64M172 148V96c0-7 6-12 12-12s12 5 12 12v56" fill="none"/>
        <path d="M217 148c0-7 5-12 12-12h52c7 0 12 5 12 12v36c0 23-17 42-38 42s-38-19-38-42z" fill="#f4f0e9"/>
        <path d="M224 148v-40c0-7 6-12 12-12s12 5 12 12v40M248 148V86c0-7 6-12 12-12s12 5 12 12v62" fill="none"/>
        <path d="M166 205h30M247 216h30" stroke="#b9c3cc" stroke-width="2"/>
      </g>`,
    kettle: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M146 130h100l-12 106c-2 14-13 24-27 24h-22c-14 0-25-10-27-24z" fill="#fff"/>
        <path d="M146 130h100" stroke="#111827" stroke-width="8"/>
        <path d="M174 96h44v34h-44z" fill="#f4f0e9"/>
        <path d="M181 96h30" stroke="#111827" stroke-width="7"/>
        <path d="M246 148h17c20 0 31 15 31 37s-11 37-31 37h-17" fill="none" stroke="#374151" stroke-width="9"/>
        <path d="M146 160c-20 8-27 24-25 42 2 17 13 29 27 33" fill="none" stroke="#cfc7ba" stroke-width="9"/>
        <path d="M126 262h140" stroke="#111827" stroke-width="6"/>
        <path d="M172 186h48M172 198h30" stroke="#9aa1a9" stroke-width="2"/>
      </g>`,
    bathrobe: `
      <g stroke="#cfc7ba" stroke-width="1.4" stroke-linejoin="round">
        <path d="M160 84l40 24 40-24 30 46-26 24v96H156v-96l-26-24z" fill="#fff"/>
        <path d="M160 84l40 24-22 34-20 90M240 84l-40 24 22 34 20 90" fill="#f4f0e9"/>
        <path d="M178 142h44" stroke="#e2231a" stroke-width="7"/>
        <path d="M160 234v40M240 234v40" stroke="#cfc7ba"/>
        <path d="M186 166h28M186 178h20" stroke="#b9c3cc" stroke-width="2"/>
      </g>`
  };

  function art(key) {
    const inner = ART[key] || ART.amenity;
    return `<div class="cab-art" aria-hidden="true"><svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><ellipse cx="200" cy="262" rx="112" ry="14" fill="#111827" opacity=".08"/>${inner}</svg></div>`;
  }

  function productMedia(p) {
    if (p.photo) return `<img src="../${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}>`;
    return art(p.art || p.id);
  }

  /* ── state ───────────────────────────────────────────────────── */
  function defaultRules() {
    return { auto: true, leadTime: 2, autoLimit: 300000, coverageDays: 14 };
  }

  function seedProperty(def) {
    const inventory = {};
    Object.entries(def.inventory).forEach(([sku, v]) => {
      inventory[sku] = { onHand: v.onHand, safety: v.safety, target: v.target, avg: v.avg };
    });
    const base = Date.now();
    const offsets = [8, 22, 41, 63, 88, 112];
    const timeAt = ts => {
      const d = new Date(ts);
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    };
    return {
      inventory,
      reservations: def.reservations.map(r => Object.assign({}, r)),
      orders: [],
      orderSeq: 1,
      events: def.seedEvents.map((e, i) => {
        const ts = base - (offsets[i] || (i + 1) * 15) * 60000;
        return {
          id: 'seed-' + def.id + '-' + i,
          at: timeAt(ts),
          type: e.type,
          title: e.title,
          detail: e.detail,
          ts
        };
      }),
      checkedIn: def.checkedIn,
      sold: def.sold,
      rules: defaultRules()
    };
  }

  function seedState() {
    const props = {};
    PROP_DEFS.forEach(def => { props[def.id] = seedProperty(def); });
    return {
      v: 2,
      selected: 'gangnam',
      view: 'shop',
      cart: [],
      requests: [],
      requestSeq: 1,
      cmsSeen: [],
      cms: { endpoint: '', apiKey: '', propertyCode: 'GN', connected: false, lastSync: 0 },
      catalog: { cat: 'all', q: '', sort: 'recommend' },
      props
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedState();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 2 || !parsed.props || !parsed.props.gangnam) return seedState();
      parsed.view = 'shop';
      if (!Array.isArray(parsed.cmsSeen)) parsed.cmsSeen = [];
      return parsed;
    } catch (e) { return seedState(); }
  }

  const state = loadState();
  let modalQty = 1;
  let activeProduct = null;
  let activeLayer = null;
  let lastFocus = null;
  let toastTimer = 0;
  let layerCloseTimer = 0;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/unavailable */ }
  }

  const defById = id => PROP_DEFS.find(p => p.id === id);
  const propDef = id => defById(id) || PROP_DEFS[0];
  const currentProp = () => state.props[state.selected];
  const currentDef = () => propDef(state.selected);

  /* ── inventory engine ────────────────────────────────────────── */
  function reservedQty(prop, sku) {
    return prop.reservations.reduce((sum, r) => sum + ((KITS[r.roomType] && KITS[r.roomType][sku]) || 0), 0);
  }
  function available(prop, sku) {
    const item = prop.inventory[sku];
    return item ? Math.max(0, round1(item.onHand - reservedQty(prop, sku))) : 0;
  }
  function openOrder(prop, sku) {
    return prop.orders.find(o => o.sku === sku && o.status !== 'received');
  }
  function targetFor(item, rules) {
    const byDays = item.avg * Math.max(1, rules.coverageDays);
    const byLead = item.safety + item.avg * Math.max(1, rules.leadTime);
    return Math.max(byDays, byLead, item.safety);
  }
  function packQty(sku, need, product) {
    const pack = Math.max(1, Number(product.pack || 1));
    return Math.max(pack, Math.ceil(need / pack) * pack);
  }
  function orderAmount(prop, sku, qty) {
    const p = P_BY_ID[sku];
    return p ? p.price * qty : 0;
  }
  function nextOrderId(prop) {
    const seq = prop.orderSeq || 1;
    prop.orderSeq = seq + 1;
    return 'PO-' + dateCode() + '-' + String(seq).padStart(3, '0');
  }
  function pushEvent(prop, type, title, detail, tag) {
    prop.events.unshift({
      id: 'evt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      at: nowTime(), ts: Date.now(), type, title, detail, tag: tag || ''
    });
    if (prop.events.length > 60) prop.events.length = 60;
  }
  function makeOrder(propId, sku, qty, auto) {
    const prop = state.props[propId];
    const product = P_BY_ID[sku];
    if (!product || qty <= 0) return null;
    const existing = openOrder(prop, sku);
    if (existing) return existing;
    const amount = orderAmount(prop, sku, qty);
    const status = auto ? (amount > prop.rules.autoLimit ? 'pending' : 'auto') : 'approved';
    const order = {
      id: nextOrderId(prop), sku, qty, amount, status, auto: !!auto,
      createdAt: Date.now(), expected: addDays(prop.rules.leadTime)
    };
    prop.orders.unshift(order);
    if (prop.orders.length > 40) prop.orders.length = 40;
    const orderLabel = auto ? '자동발주' : '수동발주';
    const orderState = status === 'pending' ? ' · 승인 대기' : (auto ? ' · 자동 승인' : ' · 발주 확정');
    pushEvent(prop, 'order', orderLabel + ' ' + order.id + ' · ' + product.name,
      fmtQty(qty) + product.unit + ' · ' + won(amount) + orderState,
      auto ? 'AUTO ORDER' : 'MANUAL ORDER');
    return order;
  }
  function reconcile(propId, collect) {
    const prop = state.props[propId];
    if (!prop || !prop.rules.auto) return [];
    const created = [];
    Object.keys(prop.inventory).forEach(sku => {
      const item = prop.inventory[sku];
      const product = P_BY_ID[sku];
      if (!product || openOrder(prop, sku)) return;
      const avail = available(prop, sku);
      if (avail > item.safety) return;
      const target = targetFor(item, prop.rules);
      const need = target - avail;
      if (need <= 0) return;
      const order = makeOrder(propId, sku, packQty(sku, need, product), true);
      if (order) created.push(order);
    });
    if (collect) collect.push.apply(collect, created);
    return created;
  }
  function receiveOrder(propId, orderId) {
    const prop = state.props[propId];
    const order = prop.orders.find(o => o.id === orderId);
    if (!order || order.status === 'received') return false;
    const item = prop.inventory[order.sku];
    const product = P_BY_ID[order.sku];
    if (!item || !product) return false;
    item.onHand = round1(item.onHand + order.qty);
    order.status = 'received';
    order.receivedAt = Date.now();
    pushEvent(prop, 'receive', '입고 완료 · ' + product.name,
      fmtQty(order.qty) + product.unit + ' · 현재고 ' + fmtQty(item.onHand) + product.unit,
      'RECEIVE');
    return true;
  }

  function randomRoom() {
    const floor = Math.floor(Math.random() * 14) + 2;
    const room = Math.floor(Math.random() * 24) + 1;
    return String(floor) + String(room).padStart(2, '0');
  }
  function reservationFor(prop, roomType) {
    return prop.reservations.find(r => r.roomType === roomType) || null;
  }
  function addSale(propId, roomType, opts) {
    const prop = state.props[propId];
    const o = opts || {};
    const safeType = KITS[roomType] ? roomType : 'standard';
    const roomNo = o.roomNo || randomRoom();
    const res = {
      id: o.reservationId || ('R-' + dateCode() + '-' + String(Date.now()).slice(-4)),
      roomNo, roomType: safeType,
      nights: 1,
      guests: roomType === 'suite' ? 3 : 2,
      createdAt: Date.now()
    };
    prop.reservations.push(res);
    prop.sold += 1;
    const rt = D.roomTypes.find(r => r.id === safeType);
    pushEvent(prop, 'sale', '객실 판매 ' + roomNo + '호 · ' + (rt ? rt.name : roomType),
      '예약 확정 · 재고 13종 예약', o.source ? 'CMS SALE' : 'SIM SALE');
    const orders = [];
    reconcile(propId, orders);
    return { reservation: res, orders };
  }
  function deductKit(prop, sku, qty) {
    const item = prop.inventory[sku];
    if (!item || qty <= 0) return 0;
    const before = item.onHand;
    item.onHand = Math.max(0, round1(item.onHand - qty));
    return round1(before - item.onHand);
  }
  function applyCheckin(propId, opts) {
    const prop = state.props[propId];
    const o = opts || {};
    const roomType = KITS[o.roomType] ? o.roomType : 'standard';
    const kit = KITS[roomType];
    let res = null;
    if (o.reservationId) res = prop.reservations.find(r => r.id === o.reservationId) || null;
    else res = prop.reservations.find(r => r.roomType === roomType) || null;
    if (res) {
      prop.reservations = prop.reservations.filter(r => r !== res);
    } else {
      res = { id: o.reservationId || ('R-' + dateCode() + '-DIRECT'), roomNo: o.roomNo || randomRoom(), roomType };
    }
    const deducted = [];
    Object.entries(kit).forEach(([sku, qty]) => {
      const changed = deductKit(prop, sku, qty);
      if (changed > 0) deducted.push({ sku, qty: changed });
    });
    prop.checkedIn += 1;
    const rt = D.roomTypes.find(r => r.id === roomType);
    const orders = [];
    reconcile(propId, orders);
    pushEvent(prop, 'checkin', (o.source ? 'CMS 체크인 ' : '체크인 ') + (o.roomNo || res.roomNo) + '호 · ' + (rt ? rt.name : roomType),
      deducted.length + '종 자동 차감' + (orders.length ? ' · 발주 ' + orders.length + '건' : ''), o.source ? 'CMS' : 'SIM');
    return { reservation: res, deducted, orders };
  }
  function adjustInventory(propId, items) {
    const prop = state.props[propId];
    const changes = [];
    (items || []).forEach(it => {
      const item = prop.inventory[it.sku];
      if (!item || !Number.isFinite(Number(it.delta))) return;
      const before = item.onHand;
      item.onHand = Math.max(0, round1(item.onHand + Number(it.delta)));
      changes.push({ sku: it.sku, before, after: item.onHand });
    });
    const orders = [];
    reconcile(propId, orders);
    if (changes.length) {
      pushEvent(prop, 'system', '재고 조정 · ' + changes.length + '종',
        changes.map(c => (P_BY_ID[c.sku] ? P_BY_ID[c.sku].name : c.sku) + ' ' + fmtQty(c.after)).join(' · '), 'ADJUST');
    }
    return { changes, orders };
  }

  /* ── CMS ingestion ───────────────────────────────────────────── */
  function findPropertyByCode(code) {
    if (!code) return null;
    const c = String(code).toUpperCase();
    return PROP_DEFS.find(p => p.code.toUpperCase() === c || p.id.toUpperCase() === c);
  }
  function ingest(event) {
    try {
      if (!event || typeof event !== 'object') throw new Error('이벤트 객체가 아닙니다.');
      if (!event.type) throw new Error('type 필드가 없습니다.');
      const eventId = event.id ? String(event.id) : '';
      if (!Array.isArray(state.cmsSeen)) state.cmsSeen = [];
      if (eventId && state.cmsSeen.indexOf(eventId) !== -1) {
        return { ok: true, duplicate: true, id: eventId, type: event.type, message: '이미 처리된 이벤트입니다.' };
      }
      const requestedCode = (event.property && (event.property.code || event.property.id)) || state.cms.propertyCode;
      const propDefn = findPropertyByCode(requestedCode);
      if (!propDefn) throw new Error('property.code를 GN 또는 BS로 지정하세요.');
      const propId = propDefn.id;
      const res = event.reservation || {};
      let result = { ok: true, property: propDefn.code, type: event.type, deducted: [], orders: [] };
      if (event.type === 'reservation.created') {
        const sale = addSale(propId, res.roomType || 'standard', { roomNo: res.roomNo, reservationId: res.id, source: 'CMS' });
        result.reservation = sale.reservation.id;
        result.orders = sale.orders.map(o => ({ id: o.id, status: o.status }));
      } else if (event.type === 'checkin.completed') {
        const checkin = applyCheckin(propId, {
          roomType: res.roomType || 'standard',
          roomNo: res.roomNo || randomRoom(),
          reservationId: res.id || null,
          source: 'CMS'
        });
        result.deducted = checkin.deducted.map(d => ({
          sku: d.sku,
          before: round1(state.props[propId].inventory[d.sku].onHand + d.qty),
          after: state.props[propId].inventory[d.sku].onHand
        }));
        result.orders = checkin.orders.map(o => ({ id: o.id, status: o.status }));
      } else if (event.type === 'checkout.completed') {
        pushEvent(state.props[propId], 'system', 'CMS 체크아웃 ' + (res.roomNo || '') + '호', '객실 회전 완료 · 재고 변동 없음', 'CMS CHECK-OUT');
      } else if (event.type === 'inventory.adjust') {
        const adj = adjustInventory(propId, event.items);
        result.changes = adj.changes;
        result.orders = adj.orders.map(o => ({ id: o.id, status: o.status }));
      } else {
        throw new Error('지원하지 않는 type: ' + event.type);
      }
      if (eventId) {
        state.cmsSeen.push(eventId);
        if (state.cmsSeen.length > 200) state.cmsSeen.shift();
      }
      state.cms.lastSync = Date.now();
      save();
      if (state.selected === propId) renderAll();
      else { renderCms(); renderHero(); }
      return result;
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  /* ── rendering: storefront ───────────────────────────────────── */
  function stockBadge(sku) {
    const prop = currentProp();
    const item = prop.inventory[sku];
    if (!item) return '';
    if (openOrder(prop, sku)) return '<span class="cab-stock-badge is-order">발주 진행</span>';
    if (available(prop, sku) <= item.safety) return '<span class="cab-stock-badge">재고 임박</span>';
    return '';
  }
  function discount(p) {
    if (!p.oldPrice) return 0;
    return Math.round((1 - p.price / p.oldPrice) * 100);
  }
  function productCard(p) {
    return `<article class="cab-product-card">
      <button class="cab-product-media" type="button" data-open-product="${esc(p.id)}" aria-label="${esc(p.name)} 상세 보기">
        ${productMedia(p)}
        <span class="cab-product-badges">
          ${p.badge ? `<span class="cab-badge is-dark">${esc(p.badge)}</span>` : ''}
          ${p.oldPrice ? `<span class="cab-badge is-sale">${discount(p)}%</span>` : ''}
        </span>
        ${stockBadge(p.id)}
      </button>
      <div class="cab-product-body">
        <span class="cab-product-cat">${esc((CAT_BY_ID[p.cat] || {}).label || p.cat)}</span>
        <button class="cab-product-name" type="button" data-open-product="${esc(p.id)}">${esc(p.name)}</button>
        <p class="cab-product-spec">${esc(p.spec)}</p>
        <div class="cab-product-rating"><i aria-hidden="true">★★★★★</i><b>${p.rating}</b><span>(${p.reviews})</span><span>· ${esc(p.sold)}</span></div>
        <div class="cab-product-price">
          <div>
            ${p.oldPrice ? `<small>${won(p.oldPrice)}</small>` : ''}
            <b>${won(p.price)}<em>원 / ${esc(p.unit)}</em></b>
          </div>
          <span>최소 ${num(p.pack)}${esc(p.unit)}</span>
        </div>
        <div class="cab-product-actions">
          <button class="cab-card-add" type="button" data-add="${esc(p.id)}">
            <svg class="ci" aria-hidden="true"><use href="#i-plus"></use></svg> 담기
          </button>
          <button class="cab-card-detail" type="button" data-open-product="${esc(p.id)}">상세</button>
        </div>
      </div>
    </article>`;
  }

  function renderDeals() {
    const dealIds = ['bath-towel', 'linen-set', 'amenity-set', 'mattress-pad'];
    const deals = dealIds.map(id => P_BY_ID[id]).filter(p => p && p.oldPrice);
    const el = $('#dealGrid');
    if (el) el.innerHTML = deals.map(productCard).join('');
  }

  const QUICK = [
    { cat: 'linen', label: '린넨·침구', en: 'LINEN', image: 'assets/img/linen-bed.jpg' },
    { cat: 'towel', label: '타월', en: 'TOWEL', image: 'assets/img/towel.jpg' },
    { cat: 'amenity', label: '어메니티', en: 'AMENITY', art: 'amenity' },
    { cat: 'supply', label: '청소·소모품', en: 'SUPPLY', art: 'spray' },
    { cat: 'equipment', label: '객실 비품', en: 'EQUIPMENT', art: 'kettle' },
    { auto: true, label: '자동발주 센터', en: 'CMS AUTO' }
  ];
  function renderQuick() {
    const el = $('#quickCats');
    if (!el) return;
    el.innerHTML = QUICK.map(q => {
      if (q.auto) {
        return `<button class="cab-quick-tile is-auto" type="button" data-view="auto">
          <div class="cab-quick-media"><div class="cab-quick-auto"><b>AUTO</b><span>CHECK-IN → STOCK → ORDER</span></div></div>
          <span class="cab-quick-label"><b>${q.label}</b><span>${q.en}</span></span>
        </button>`;
      }
      return `<button class="cab-quick-tile" type="button" data-cat="${q.cat}" data-scroll="catalog">
        <div class="cab-quick-media">${q.image ? `<img src="../${q.image}" alt="${q.label}" loading="lazy">` : art(q.art)}</div>
        <span class="cab-quick-label"><b>${q.label}</b><span>${q.en}</span></span>
      </button>`;
    }).join('');
  }

  function renderCatalog() {
    const cat = state.catalog.cat;
    const q = state.catalog.q.trim().toLowerCase();
    let list = PRODUCTS.slice();
    if (cat !== 'all') list = list.filter(p => p.cat === cat);
    if (q) {
      list = list.filter(p => {
        const hay = [p.name, p.spec, p.desc, (CAT_BY_ID[p.cat] || {}).label].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }
    const sort = state.catalog.sort;
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    else if (sort === 'high') list.sort((a, b) => b.price - a.price);
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    const grid = $('#productGrid');
    if (!grid) return;
    grid.innerHTML = list.map(productCard).join('');
    const count = $('#catalogCount');
    if (count) count.textContent = list.length;
    const empty = $('#catalogEmpty');
    if (empty) empty.hidden = list.length > 0;
    const label = $('#catalogFilterLabel');
    if (label) label.textContent = q ? '"' + state.catalog.q + '" 검색' : ((CAT_BY_ID[cat] || {}).label || '전체') + ' 카테고리';
    $$('#filterRow button').forEach(b => b.classList.toggle('is-active', b.dataset.cat === cat));
    const headerCat = $('#headerCat');
    if (headerCat) headerCat.value = cat;
    const catSearch = $('#catalogSearch');
    if (catSearch && catSearch.value !== state.catalog.q) catSearch.value = state.catalog.q;
    const headerSearch = $('#headerSearchInput');
    if (headerSearch && headerSearch.value !== state.catalog.q) headerSearch.value = state.catalog.q;
  }

  function renderBundles() {
    const el = $('#bundleGrid');
    if (!el) return;
    el.innerHTML = D.bundles.map(b => `<article class="cab-bundle-card">
      <div class="cab-bundle-media">
        <img src="../${esc(b.image)}" alt="${esc(b.name)}" loading="lazy">
        <span class="cab-badge is-dark cab-bundle-label">${esc(b.label)}</span>
      </div>
      <div class="cab-bundle-body">
        <span class="cab-bundle-meta">${esc(b.rooms)} · 맞춤 구성</span>
        <h3>${esc(b.name)}</h3>
        <p>${esc(b.copy)}</p>
        <ul>${b.items.map(i => '<li>' + esc(i) + '</li>').join('')}</ul>
        <button class="cab-text-link" type="button" data-cat="${esc(b.cat)}" data-scroll="catalog">구성 상품 보기 <svg class="ci" aria-hidden="true"><use href="#i-arrow"></use></svg></button>
      </div>
    </article>`).join('');
  }

  function renderNotices() {
    const el = $('#noticeList');
    if (!el) return;
    el.innerHTML = D.notices.map(n => `<li><a href="#bundles"><em>${esc(n.tag)}</em><b>${esc(n.title)}</b></a><span>${esc(n.date)}</span></li>`).join('');
  }

  /* ── rendering: hero / auto ──────────────────────────────────── */
  function lowItems(prop) {
    return Object.keys(prop.inventory).map(sku => {
      const item = prop.inventory[sku];
      const avail = available(prop, sku);
      const order = openOrder(prop, sku);
      return { sku, item, avail, order, ratio: item.safety ? avail / item.safety : 9, coverage: item.avg > 0 ? avail / item.avg : 99 };
    }).filter(x => x.avail <= x.item.safety);
  }
  function openOrders(prop) { return prop.orders.filter(o => o.status !== 'received'); }
  function pendingOrders(prop) { return prop.orders.filter(o => o.status === 'pending'); }

  function renderHero() {
    const prop = currentProp();
    const low = lowItems(prop);
    const orders = openOrders(prop);
    $$('[data-hero-checkin]').forEach(el => { el.textContent = prop.checkedIn; });
    $$('[data-hero-sold]').forEach(el => { el.textContent = prop.sold; });
    $$('[data-hero-orders]').forEach(el => { el.textContent = orders.length; });
    $$('[data-hero-low]').forEach(el => { el.textContent = low.length; });
    $$('[data-console-checkin]').forEach(el => { el.innerHTML = prop.checkedIn + '<small>실</small>'; });
    $$('[data-console-orders]').forEach(el => { el.innerHTML = orders.length + '<small>건</small>'; });
    $$('[data-console-low]').forEach(el => { el.textContent = low.length; });
    const feed = $('#heroFeed');
    const feedEvent = prop.events.find(e => e.type === 'checkin' || e.type === 'sale') || prop.events[0];
    if (feed && feedEvent) feed.textContent = feedEvent.title + ' · ' + feedEvent.detail;
    const def = currentDef();
    $$('[data-hero-caption]').forEach(el => { el.textContent = 'MODU HOTEL ' + def.short.replace('점', '') + ' · ' + def.rooms + ' ROOMS · CMS CONNECTED'; });
    $$('[data-console-prop]').forEach(el => { el.textContent = 'MODU HOTEL · ' + def.short; });
    const mini = $('#autoMiniRows');
    if (mini) {
      const top = low.slice().sort((a, b) => a.ratio - b.ratio).slice(0, 3);
      mini.innerHTML = top.length ? top.map(x => {
        const p = P_BY_ID[x.sku];
        const t = targetFor(x.item, prop.rules);
        const pct = Math.min(100, Math.round(x.avail / Math.max(t, 1) * 100));
        return `<div class="cab-console-row">
          <div><b>${esc(p ? p.name : x.sku)}</b><span>가용 ${fmtQty(x.avail)} / 안전 ${fmtQty(x.item.safety)}${esc(p ? p.unit : '')}</span></div>
          <div class="cab-console-bar"><i style="width:${pct}%"></i></div>
          <em class="${x.order ? 'is-warn' : ''}">${x.order ? '발주중' : (x.coverage < 1 ? 'D-0' : 'D-' + Math.floor(x.coverage))}</em>
        </div>`;
      }).join('') : '<div class="cab-console-row"><div><b>재고 정상</b><span>안전재고 이하 품목이 없습니다.</span></div><div class="cab-console-bar"><i style="width:100%;background:#10b981"></i></div><em style="color:#0f766e">정상</em></div>';
    }
  }

  function renderKpis() {
    const prop = currentProp();
    const low = lowItems(prop);
    const orders = openOrders(prop);
    const pending = pendingOrders(prop);
    const set = (sel, value, unit) => { const el = $(sel); if (el) el.innerHTML = value + '<small>' + unit + '</small>'; };
    set('[data-kpi-checkin]', prop.checkedIn, '실');
    set('[data-kpi-low]', low.length, '건');
    set('[data-kpi-orders]', orders.length, '건');
    const sold = $('[data-kpi-sold]'); if (sold) sold.textContent = prop.sold;
    const res = $('[data-kpi-res]'); if (res) res.textContent = prop.reservations.length;
    const pend = $('[data-kpi-pending]'); if (pend) pend.textContent = pending.length;
  }

  function statusFor(x) {
    if (x.order) return { key: 'ordered', label: '발주 진행' };
    if (x.avail <= x.item.safety) return { key: 'danger', label: '발주 필요' };
    if (x.avail <= x.item.safety * 1.35) return { key: 'warn', label: '주의' };
    return { key: 'ok', label: '정상' };
  }
  function renderInventory() {
    const body = $('#inventoryBody');
    if (!body) return;
    const prop = currentProp();
    const rows = Object.keys(prop.inventory).map(sku => {
      const item = prop.inventory[sku];
      const p = P_BY_ID[sku];
      const avail = available(prop, sku);
      const order = openOrder(prop, sku);
      const stat = statusFor({ item, avail, order });
      return { sku, item, p, avail, order, stat, coverage: item.avg > 0 ? avail / item.avg : 99 };
    }).sort((a, b) => {
      const rank = { danger: 0, ordered: 1, warn: 2, ok: 3 };
      return (rank[a.stat.key] - rank[b.stat.key]) || (a.avail / Math.max(a.item.safety, 1) - b.avail / Math.max(b.item.safety, 1));
    });
    body.innerHTML = rows.map(r => {
      const t = targetFor(r.item, prop.rules);
      const pct = Math.min(100, Math.round(r.avail / Math.max(t, 1) * 100));
      const marker = Math.min(96, Math.round(r.item.safety / Math.max(t, 1) * 100));
      const barClass = r.stat.key === 'danger' ? ' is-danger' : (r.stat.key === 'warn' || r.stat.key === 'ordered' ? ' is-warn' : '');
      const coverage = r.coverage >= 100 ? '100일+' : (r.coverage < 1 ? '<1일' : r.coverage.toFixed(1) + '일');
      return `<tr>
        <td><div class="cab-inv-product"><b>${esc(r.p ? r.p.name : r.sku)}</b><span>${esc(r.sku)}</span><div class="cab-mini-bar${barClass}"><i style="width:${pct}%"></i><em style="left:${marker}%"></em></div></div></td>
        <td><b class="cab-inv-num">${fmtQty(r.item.onHand)}</b><span class="cab-inv-sub">예약 ${fmtQty(reservedQty(prop, r.sku))}</span></td>
        <td><b class="cab-inv-num">${fmtQty(r.avail)}</b></td>
        <td><span class="cab-inv-sub">${fmtQty(r.item.safety)}</span></td>
        <td><span class="cab-inv-sub">${coverage}</span></td>
        <td><span class="cab-status is-${r.stat.key}">${r.stat.label}</span></td>
        <td><button class="cab-order-btn${r.order ? '' : ' is-primary'}" type="button" data-manual-order="${esc(r.sku)}" ${r.order ? 'disabled' : ''}>${r.order ? '발주중' : '발주'}</button></td>
      </tr>`;
    }).join('');
  }

  function statusLabel(s) {
    return { auto: '자동 승인', pending: '승인 대기', approved: '발주 확정', received: '입고 완료' }[s] || s;
  }
  function renderOrders() {
    const el = $('#orderList');
    const countEl = $('#orderCount');
    if (!el) return;
    const prop = currentProp();
    const list = prop.orders.slice().sort((a, b) => {
      const rank = { pending: 0, auto: 1, approved: 2, received: 3 };
      return (rank[a.status] - rank[b.status]) || (b.createdAt - a.createdAt);
    }).slice(0, 12);
    if (countEl) countEl.textContent = openOrders(prop).length;
    if (!list.length) {
      el.innerHTML = '<div class="cab-order-empty">진행 중인 발주가 없습니다. 재고 점검을 실행해 보세요.</div>';
      return;
    }
    el.innerHTML = list.map(o => {
      const p = P_BY_ID[o.sku] || { name: o.sku, unit: '' };
      const actions = o.status === 'pending'
        ? `<button type="button" class="is-dark" data-approve="${esc(o.id)}">승인</button>`
        : (o.status === 'received'
          ? `<span class="cab-order-qty">${new Date(o.receivedAt || o.createdAt).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })}</span>`
          : `<button type="button" class="is-dark" data-receive="${esc(o.id)}">입고 처리</button>`);
      return `<div class="cab-order-row">
        <div class="cab-order-main"><b>${esc(p.name)}</b><span>${esc(o.id)} · ${o.expected} 도착 예정</span></div>
        <div class="cab-order-qty">${fmtQty(o.qty)}${esc(p.unit || '')}</div>
        <div class="cab-order-amount"><b>${won(o.amount)}</b><span>VAT 포함</span></div>
        <span class="cab-order-status is-${esc(o.status)}">${statusLabel(o.status)}</span>
        <div class="cab-order-actions">${actions}</div>
      </div>`;
    }).join('');
  }

  const EVENT_LABEL = { checkin: 'CHECK-IN', sale: 'SALE', order: 'AUTO ORDER', receive: 'RECEIVE', system: 'SYSTEM' };
  function renderEvents() {
    const el = $('#eventFeed');
    if (!el) return;
    const prop = currentProp();
    el.innerHTML = prop.events.slice(0, 15).map(e => `<div class="cab-event-item is-${esc(e.type)}">
      <span class="cab-event-time">${esc(e.at)}</span>
      <div class="cab-event-body"><b>${esc(e.title)}</b><span>${esc(e.detail)}</span><em>${esc(e.tag || EVENT_LABEL[e.type] || 'EVENT')}</em></div>
    </div>`).join('');
  }

  function renderCms() {
    const c = state.cms;
    const connected = !!(c.connected && c.endpoint);
    $$('[data-cms-open]').forEach(b => b.classList.toggle('is-connected', connected));
    const header = $('#headerCmsLabel');
    if (header) header.textContent = connected ? 'CMS 연동됨' : 'CMS 데모';
    const autoLabel = $('#autoCmsLabel');
    if (autoLabel) autoLabel.textContent = connected ? 'CMS 연동됨 · ' + (c.propertyCode || 'GN') : 'CMS 데모 모드';
    const sync = $('#autoCmsSync');
    if (sync) sync.textContent = connected ? ('마지막 동기화 ' + relative(c.lastSync)) : 'JS Bridge 대기 중';
    const dot = $('#cmsStatusDot');
    if (dot) dot.className = 'cab-status-dot ' + (connected ? 'is-connected' : 'is-demo');
    const title = $('#cmsSummaryTitle');
    if (title) title.textContent = connected ? '이벤트 릴레이 연결됨' : '데모 모드로 실행 중';
    const copy = $('#cmsSummaryCopy');
    if (copy) copy.textContent = connected
      ? '등록한 릴레이로 CMS 이벤트를 전달받을 수 있습니다. 실제 웹훅 수신은 릴레이 서버에서 처리합니다.'
      : '이벤트 계약과 자동발주 엔진은 동작합니다. 실제 CMS를 연결하려면 이벤트 릴레이 URL을 등록하세요.';
    const code = $('#cmsPropCode'); if (code) code.textContent = c.propertyCode || 'GN';
    const mode = $('#cmsMode'); if (mode) mode.textContent = c.endpoint ? 'REST + JS Bridge' : 'JS Bridge';
    const last = $('#cmsLastEvent');
    if (last) last.textContent = currentProp().events[0] ? relative(currentProp().events[0].ts) : '이벤트 없음';
    const status = $('#connectStatus');
    if (status) {
      status.className = 'cab-connect-status ' + (connected ? 'is-connected' : '');
      const sb = status.querySelector('b'); const sp = status.querySelector('p');
      if (sb) sb.textContent = connected ? '연결됨' : '데모 모드';
      if (sp) sp.textContent = connected
        ? '이벤트 릴레이 연결이 확인되었습니다. 서버 웹훅 → JS 브리지 순서로 이벤트를 전달하세요.'
        : '연동 URL을 등록하면 이벤트 릴레이 연결을 테스트할 수 있습니다.';
    }
  }

  function renderPropertySelect() {
    const sel = $('#propertySelect');
    if (!sel) return;
    sel.innerHTML = PROP_DEFS.map(p => `<option value="${p.id}">${esc(p.name)} · ${p.rooms}실</option>`).join('');
    sel.value = state.selected;
  }

  /* ── cart ────────────────────────────────────────────────────── */
  function cartLines() {
    return state.cart.map(ci => {
      const p = P_BY_ID[ci.id];
      return p ? { p, qty: ci.qty } : null;
    }).filter(Boolean);
  }
  function cartTotal() { return cartLines().reduce((sum, l) => sum + l.p.price * l.qty, 0); }
  function cartCount() { return state.cart.length; }
  function addToCart(id, qty) {
    const p = P_BY_ID[id];
    if (!p) return;
    const step = Math.max(1, p.pack);
    const add = Math.max(step, Math.ceil((qty || step) / step) * step);
    const line = state.cart.find(ci => ci.id === id);
    if (line) line.qty += add; else state.cart.push({ id, qty: add });
    save(); renderCart(); toast(p.name + ' ' + num(add) + p.unit + objParticle(p.unit) + ' 장바구니에 담았습니다.');
  }
  function changeCartQty(id, dir) {
    const p = P_BY_ID[id];
    const line = state.cart.find(ci => ci.id === id);
    if (!p || !line) return;
    const step = Math.max(1, p.pack);
    line.qty += dir * step;
    if (line.qty < step) state.cart = state.cart.filter(ci => ci.id !== id);
    save(); renderCart();
  }
  function removeCart(id) {
    state.cart = state.cart.filter(ci => ci.id !== id);
    save(); renderCart(); toast('장바구니에서 삭제했습니다.');
  }
  function renderCart() {
    const lines = cartLines();
    const count = cartCount();
    $$('#cartCount, #mobileCartCount, #cartDrawerCount').forEach(el => { el.textContent = count; });
    const headerBadge = $('#cartCount');
    if (headerBadge) headerBadge.hidden = count === 0;
    const body = $('#cartBody');
    const foot = $('#cartFoot');
    if (!body) return;
    if (!lines.length) {
      body.innerHTML = `<div class="cab-cart-empty"><svg class="ci" aria-hidden="true"><use href="#ci-cart"></use></svg><b>장바구니가 비어 있습니다.</b><p>필요한 비품을 담고 B2B 발주서를 요청하세요.</p><button class="btn btn-outline btn-sm" type="button" data-close-layer>상품 둘러보기</button></div>`;
      if (foot) foot.hidden = true;
      return;
    }
    if (foot) foot.hidden = false;
    body.innerHTML = lines.map(l => `<div class="cab-cart-item">
      <div class="cab-cart-thumb">${productMedia(l.p)}</div>
      <div class="cab-cart-info">
        <b>${esc(l.p.name)}</b>
        <span>${won(l.p.price)} / ${esc(l.p.unit)} · 최소 ${num(l.p.pack)}${esc(l.p.unit)}</span>
        <div class="cab-cart-line">
          <span class="cab-qty"><button type="button" data-cart-qty="dec" data-id="${esc(l.p.id)}" aria-label="수량 줄이기"><svg class="ci" aria-hidden="true"><use href="#i-minus"></use></svg></button><b>${num(l.qty)}${esc(l.p.unit)}</b><button type="button" data-cart-qty="inc" data-id="${esc(l.p.id)}" aria-label="수량 늘리기"><svg class="ci" aria-hidden="true"><use href="#i-plus"></use></svg></button></span>
          <b>${won(l.p.price * l.qty)}</b>
        </div>
        <button class="cab-cart-remove" type="button" data-cart-remove="${esc(l.p.id)}">삭제</button>
      </div>
    </div>`).join('');
    const total = cartTotal();
    const sub = $('#cartSubtotal'); if (sub) sub.textContent = won(total);
    const ship = $('#cartShipping'); if (ship) ship.textContent = total >= 300000 ? '무료' : '별도 견적';
  }

  /* ── product modal ───────────────────────────────────────────── */
  function productDetail(p) {
    const buyStep = Math.max(1, p.pack);
    return `<header class="cab-modal-head">
      <div><span>B2B PRODUCT · ${esc((CAT_BY_ID[p.cat] || {}).label || p.cat)}</span><h2>상품 상세</h2></div>
      <button class="cab-close" type="button" data-close-layer aria-label="닫기"><svg class="ci" aria-hidden="true"><use href="#i-close"></use></svg></button>
    </header>
    <div class="cab-product-detail">
      <div class="cab-product-detail-media">${productMedia(p)}${p.oldPrice ? `<span class="cab-badge is-sale" style="position:absolute;top:14px;left:14px">${discount(p)}%</span>` : ''}</div>
      <div class="cab-product-detail-body">
        <span class="cab-product-cat">${esc((CAT_BY_ID[p.cat] || {}).label || p.cat)}</span>
        <h2 id="productModalTitle">${esc(p.name)}</h2>
        <p class="cab-product-detail-spec">${esc(p.spec)}</p>
        <p class="cab-product-detail-desc">${esc(p.desc)}</p>
        <div class="cab-detail-price"><b>${won(p.price)}</b><span>/ ${esc(p.unit)} · VAT 포함</span>${p.oldPrice ? `<span style="text-decoration:line-through;margin-left:auto">${won(p.oldPrice)}</span>` : ''}</div>
        <div class="cab-detail-meta">
          <div><span>최소 발주</span><b>${num(p.pack)}${esc(p.unit)}</b></div>
          <div><span>포장 단위</span><b>${num(p.pack)}${esc(p.unit)} 단위</b></div>
          <div><span>배송</span><b>오후 2시 이전 당일 출고</b></div>
          <div><span>재고 상태</span><b>${p.auto ? 'CMS 자동발주 품목' : '일반 구매 품목'}</b></div>
        </div>
        ${p.auto ? '<div class="cab-detail-auto"><svg class="ci" aria-hidden="true"><use href="#ci-refresh"></use></svg><span>체크인 수량에 맞춰 자동 차감·자동발주되는 품목입니다. 지점별 안전재고는 자동발주 센터에서 설정합니다.</span></div>' : ''}
        <div class="cab-detail-buy">
          <span class="cab-qty">
            <button type="button" data-modal-qty="-1" aria-label="수량 줄이기"><svg class="ci" aria-hidden="true"><use href="#i-minus"></use></svg></button>
            <b id="modalQty">${num(buyStep)}${esc(p.unit)}</b>
            <button type="button" data-modal-qty="1" aria-label="수량 늘리기"><svg class="ci" aria-hidden="true"><use href="#i-plus"></use></svg></button>
          </span>
          <button class="btn btn-lime" type="button" data-add-detail="${esc(p.id)}">장바구니 담기</button>
        </div>
        <p style="margin-top:8px;color:var(--cab-muted-2);font-size:8.5px">합계 <b id="modalTotal" style="color:var(--cab-ink);font-family:var(--num)">${won(buyStep * p.price)}</b> · 배송비 별도</p>
      </div>
    </div>`;
  }
  function updateModalQty() {
    if (!activeProduct) return;
    const p = P_BY_ID[activeProduct];
    if (!p) return;
    const step = Math.max(1, p.pack);
    const el = $('#modalQty');
    if (el) el.textContent = num(modalQty) + p.unit;
    const total = $('#modalTotal');
    if (total) total.textContent = won(modalQty * p.price);
    modalQty = Math.max(step, modalQty);
  }
  function openProduct(id) {
    const p = P_BY_ID[id];
    if (!p) return;
    activeProduct = id;
    modalQty = Math.max(1, p.pack);
    $('#productModalBody').innerHTML = productDetail(p);
    openLayer('productModal');
  }

  /* ── layers ──────────────────────────────────────────────────── */
  function openLayer(id) {
    const switching = !!(activeLayer && activeLayer !== id);
    if (switching) closeLayer(true);
    const mobile = $('[data-cab-mobile]');
    if (mobile) mobile.classList.remove('is-open');
    if (!switching) lastFocus = document.activeElement;
    activeLayer = id;
    const backdrop = $('#layerBackdrop');
    if (backdrop) backdrop.hidden = false;
    const layer = document.getElementById(id);
    if (layer) {
      layer.hidden = false;
      window.clearTimeout(layerCloseTimer);
      const focusEl = layer.querySelector('button, input, select, textarea, a[href]');
      if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), 30);
    }
    document.body.classList.add('no-scroll');
  }
  function closeLayer(silent) {
    if (!activeLayer) return;
    const layer = document.getElementById(activeLayer);
    if (layer) layer.hidden = true;
    const backdrop = $('#layerBackdrop');
    if (backdrop) backdrop.hidden = true;
    activeLayer = null;
    document.body.classList.remove('no-scroll');
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function openCart() { renderCart(); openLayer('cartDrawer'); }
  function openCms() {
    const f = $('#cmsForm');
    if (f) {
      f.endpoint.value = state.cms.endpoint || '';
      f.apiKey.value = state.cms.apiKey || '';
      f.propertyCode.value = state.cms.propertyCode || 'GN';
    }
    renderCms();
    openLayer('cmsModal');
  }
  function openGuide() {
    updateSamples();
    openLayer('guideModal');
  }
  function buildEvent(type, roomType, roomNo) {
    const prop = currentDef();
    const base = {
      id: 'evt_' + dateCode() + '_' + String(Date.now()).slice(-5),
      type,
      occurredAt: new Date().toISOString(),
      property: { code: prop.code, name: prop.name },
      reservation: { id: 'R-' + dateCode() + '-' + String(Date.now()).slice(-4), roomNo, roomType, nights: 1, guests: 2 }
    };
    if (type === 'inventory.adjust') {
      base.reservation = undefined;
      base.items = [{ sku: 'bath-towel', delta: -6 }, { sku: 'water', delta: -4 }];
    }
    return base;
  }
  function openWebhook() {
    const type = $('#webhookType') ? $('#webhookType').value : 'checkin.completed';
    const roomType = $('#webhookRoomType') ? $('#webhookRoomType').value : 'standard';
    const roomNo = $('#webhookRoomNo') ? $('#webhookRoomNo').value.trim() || '1203' : '1203';
    const payload = buildEvent(type, roomType, roomNo);
    const ta = $('#webhookPayload');
    if (ta) ta.value = JSON.stringify(payload, null, 2);
    const res = $('#webhookResult');
    if (res) { res.hidden = true; res.className = 'cab-webhook-result'; }
    openLayer('webhookModal');
  }
  function updateSamples() {
    const prop = currentDef();
    const sample = buildEvent('checkin.completed', 'standard', '1203');
    sample.property.name = prop.name;
    sample.property.code = prop.code;
    const es = $('#eventSample');
    if (es) es.textContent = JSON.stringify(sample, null, 2);
    const cs = $('#contractSample');
    if (cs) cs.textContent = JSON.stringify(sample, null, 2);
    const bridge = $('#bridgeSample');
    if (bridge) bridge.textContent = `// 1. 직접 호출
window.ModuCabinetCMS.ingest(${JSON.stringify(sample, null, 2)});

// 2. iframe / 부모 창에서 전달
targetWindow.postMessage({
  type: 'modu-cabinet:cms-event',
  payload: event
}, '*');

// 3. DOM 커스텀 이벤트
document.dispatchEvent(new CustomEvent('cabinet:cms-event', { detail: event }));`;
  }

  /* ── views / filters ─────────────────────────────────────────── */
  function jumpTop() {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
  }
  function scrollToSection(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    const header = $('.cab-header');
    const offset = (header ? header.getBoundingClientRect().height : 120) + 1;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  }
  function scrollToCatalog() {
    scrollToSection('#catalog');
  }
  function updateViewUI() {
    const auto = state.view === 'auto';
    const shopView = $('#shopView');
    const autoView = $('#autoView');
    if (shopView) shopView.hidden = auto;
    if (autoView) autoView.hidden = !auto;
    const autoNav = $('.cab-nav-auto');
    if (autoNav) autoNav.classList.toggle('is-active', auto);
    $$('.cab-auto-mobile').forEach(b => b.classList.toggle('is-active', auto));
    const allNav = $('.cab-nav > button[data-cat="all"]');
    if (allNav) allNav.classList.toggle('is-active', !auto && state.catalog.cat === 'all');
    $$('.cab-nav > button[data-cat]').forEach(b => b.classList.toggle('is-active', !auto && b.dataset.cat === state.catalog.cat));
  }
  function setView(view, opts) {
    state.view = view === 'auto' ? 'auto' : 'shop';
    save();
    updateViewUI();
    const mobile = $('[data-cab-mobile]');
    if (mobile) mobile.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    const toggle = $('[data-cab-menu]');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (state.view === 'auto') renderAuto();
    if (!opts || !opts.keepScroll) jumpTop();
    try { history.replaceState(null, '', state.view === 'auto' ? '#auto' : location.pathname + location.search); } catch (e) { /* file:// */ }
  }
  function renderAuto() {
    renderPropertySelect();
    renderInventory();
    renderOrders();
    renderEvents();
    renderKpis();
    renderCms();
    renderHero();
    const sim = $('#simRoomType');
    if (sim && !sim.options.length) {
      sim.innerHTML = D.roomTypes.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
    }
    const prop = currentProp();
    const lead = $('#leadTime'); if (lead) lead.value = prop.rules.leadTime;
    const limit = $('#autoLimit'); if (limit) limit.value = prop.rules.autoLimit;
    const cover = $('#coverageDays'); if (cover) cover.value = prop.rules.coverageDays;
    const toggle = $('#autoToggle'); if (toggle) toggle.checked = !!prop.rules.auto;
  }
  function filterCategory(cat, scroll) {
    state.catalog.cat = CAT_BY_ID[cat] ? cat : 'all';
    save();
    setView('shop', { keepScroll: true });
    renderCatalog();
    updateViewUI();
    if (scroll) scrollToCatalog();
  }

  function renderAll() {
    renderQuick();
    renderDeals();
    renderBundles();
    renderNotices();
    renderCatalog();
    renderPropertySelect();
    renderHero();
    renderKpis();
    renderInventory();
    renderOrders();
    renderEvents();
    renderCms();
    renderCart();
    updateSamples();
    updateViewUI();
    const prop = currentProp();
    const lead = $('#leadTime'); if (lead) lead.value = prop.rules.leadTime;
    const limit = $('#autoLimit'); if (limit) limit.value = prop.rules.autoLimit;
    const cover = $('#coverageDays'); if (cover) cover.value = prop.rules.coverageDays;
    const toggle = $('#autoToggle'); if (toggle) toggle.checked = !!prop.rules.auto;
  }

  /* ── toast ───────────────────────────────────────────────────── */
  function toast(msg, isError) {
    const el = $('#cabToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', !!isError);
    el.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-on'), 2800);
  }

  /* ── simulation ──────────────────────────────────────────────── */
  function simulate(action) {
    const prop = currentProp();
    const roomType = ($('#simRoomType') && $('#simRoomType').value) || 'standard';
    const rtName = (D.roomTypes.find(r => r.id === roomType) || {}).name || roomType;
    if (action === 'sale') {
      const sale = addSale(state.selected, roomType);
      save(); renderAll();
      toast(sale.reservation.roomNo + '호 ' + rtName + ' 객실 판매 · 재고 ' + (sale.orders.length ? '발주 ' + sale.orders.length + '건' : '예약 완료'));
    } else if (action === 'checkin') {
      const checkin = applyCheckin(state.selected, { roomType, source: '' });
      save(); renderAll();
      toast('체크인 처리 · ' + checkin.deducted.length + '종 차감' + (checkin.orders.length ? ' · 자동발주 ' + checkin.orders.length + '건' : ''));
    } else if (action === 'checkin-bulk') {
      const types = ['standard', 'standard', 'deluxe', 'standard', 'deluxe'];
      let deducted = 0; let orders = 0;
      types.forEach(t => {
        const c = applyCheckin(state.selected, { roomType: t, source: '' });
        deducted += c.deducted.length; orders += c.orders.length;
      });
      save(); renderAll();
      toast('체크인 5실 처리 · ' + deducted + '건 차감 · 자동발주 ' + orders + '건');
    }
  }

  /* ── checkout ────────────────────────────────────────────────── */
  function openCheckout() {
    const lines = cartLines();
    if (!lines.length) { toast('장바구니가 비어 있습니다.'); return; }
    const summary = $('#checkoutSummary');
    if (summary) {
      summary.innerHTML = lines.map(l => `<div><span>${esc(l.p.name)} × ${num(l.qty)}${esc(l.p.unit)}</span><b>${won(l.p.price * l.qty)}</b></div>`).join('') +
        `<div style="border-top:1px solid var(--cab-line);margin-top:4px;padding-top:6px"><b>합계</b><b>${won(cartTotal())}</b></div>`;
    }
    const form = $('#checkoutForm');
    const success = $('#checkoutSuccess');
    if (form) {
      form.hidden = false;
      form.reset();
      $$('input, textarea', form).forEach(el => el.classList.remove('is-invalid'));
      const def = currentDef();
      if (Array.from(form.property.options).some(o => o.value === def.name)) form.property.value = def.name;
    }
    if (success) success.hidden = true;
    openLayer('checkoutModal');
  }
  function submitCheckout(e) {
    e.preventDefault();
    const form = e.currentTarget;
    let ok = true;
    $$('[required]', form).forEach(el => {
      if (el.type === 'checkbox') { if (!el.checked) ok = false; return; }
      if (!el.value.trim()) { el.classList.add('is-invalid'); ok = false; }
      else el.classList.remove('is-invalid');
    });
    if (!ok) { toast('필수 항목을 확인해 주세요.', true); return; }
    const lines = cartLines();
    if (!lines.length) { toast('장바구니가 비어 있습니다.', true); return; }
    const total = cartTotal();
    const seq = state.requestSeq || 1;
    state.requestSeq = seq + 1;
    const req = {
      id: 'RQ-' + dateCode() + '-' + String(seq).padStart(3, '0'),
      createdAt: Date.now(),
      property: form.property.value,
      company: form.company.value.trim(),
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      items: lines.map(l => ({ sku: l.p.id, qty: l.qty, price: l.p.price })),
      total,
      status: 'requested'
    };
    state.requests.push(req);
    state.cart = [];
    save();
    renderCart();
    form.hidden = true;
    const success = $('#checkoutSuccess');
    if (success) success.hidden = false;
    const rn = $('#requestNumber'); if (rn) rn.textContent = req.id;
    toast('발주서 요청 접수 · ' + req.id);
  }

  /* ── CMS form ────────────────────────────────────────────────── */
  function submitCms(e) {
    e.preventDefault();
    const f = e.currentTarget;
    state.cms.endpoint = f.endpoint.value.trim();
    state.cms.apiKey = f.apiKey.value.trim();
    state.cms.propertyCode = f.propertyCode.value;
    state.cms.connected = false;
    const mapped = PROP_DEFS.find(p => p.code === state.cms.propertyCode);
    if (mapped) state.selected = mapped.id;
    save();
    renderAll();
    toast('CMS 연동 설정을 저장했습니다. 연결 테스트로 상태를 확인하세요.');
  }
  function testConnection() {
    const f = $('#cmsForm');
    if (!f) return;
    const endpoint = f.endpoint.value.trim();
    const status = $('#connectStatus');
    if (!endpoint) {
      state.cms.endpoint = '';
      state.cms.connected = false;
      save();
      setConnectStatus('데모 모드', '연동 URL이 없습니다. JS 브리지로 이벤트를 전달할 수 있습니다.', '');
      toast('연동 URL이 없어 데모 모드로 동작합니다.');
      return;
    }
    state.cms.endpoint = endpoint;
    state.cms.apiKey = f.apiKey.value.trim();
    state.cms.propertyCode = f.propertyCode.value;
    save();
    const btn = $('#testConnection');
    if (btn) { btn.disabled = true; btn.textContent = '테스트 중…'; }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    fetch(endpoint, {
      method: 'GET',
      headers: Object.assign({ Accept: 'application/json' }, f.apiKey.value.trim() ? { Authorization: 'Bearer ' + f.apiKey.value.trim() } : {}),
      signal: controller.signal
    }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      state.cms.connected = true;
      state.cms.lastSync = Date.now();
      save();
      renderCms();
      setConnectStatus('연결됨', '릴레이 응답을 확인했습니다. 이제 CMS 이벤트를 JS 브리지로 전달할 수 있습니다.', 'is-connected');
      toast('CMS 릴레이 연결을 확인했습니다.');
    }).catch(err => {
      state.cms.connected = false;
      save();
      renderCms();
      setConnectStatus('연결 실패', '응답을 확인하지 못했습니다 (' + (err.name === 'AbortError' ? '시간 초과' : err.message) + '). CORS·인증·URL을 확인하세요.', 'is-error');
      toast('연결 테스트에 실패했습니다.', true);
    }).finally(() => {
      clearTimeout(timer);
      if (btn) { btn.disabled = false; btn.textContent = '연결 테스트'; }
    });
  }
  function setConnectStatus(title, copy, cls) {
    const status = $('#connectStatus');
    if (!status) return;
    status.className = 'cab-connect-status ' + (cls || '');
    const b = status.querySelector('b'); const p = status.querySelector('p');
    if (b) b.textContent = title;
    if (p) p.textContent = copy;
  }

  /* ── copy ────────────────────────────────────────────────────── */
  function copyText(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const text = el.textContent;
    const done = () => toast('클립보드에 복사했습니다.');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('복사에 실패했습니다.', true); }
    document.body.removeChild(ta);
  }

  /* ── init ────────────────────────────────────────────────────── */
  function initState() {
    PROP_DEFS.forEach(def => {
      if (!state.props[def.id]) state.props[def.id] = seedProperty(def);
      const p = state.props[def.id];
      if (!p.rules) p.rules = defaultRules();
      if (!Array.isArray(p.events)) p.events = [];
      if (!Array.isArray(p.orders)) p.orders = [];
      if (!Array.isArray(p.reservations)) p.reservations = [];
      p.orderSeq = Math.max(Number(p.orderSeq) || 1, p.orders.length + 1);
      reconcile(def.id);
    });
    if (!state.cms) state.cms = { endpoint: '', apiKey: '', propertyCode: 'GN', connected: false, lastSync: 0 };
    if (!state.catalog) state.catalog = { cat: 'all', q: '', sort: 'recommend' };
    if (!Array.isArray(state.cart)) state.cart = [];
    if (!Array.isArray(state.requests)) state.requests = [];
    if (!Array.isArray(state.cmsSeen)) state.cmsSeen = [];
    if (!state.selected || !state.props[state.selected]) state.selected = PROP_DEFS[0].id;
    save();
  }

  function bind() {
    document.addEventListener('click', e => {
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        e.preventDefault();
        filterCategory(catBtn.dataset.cat, true);
        return;
      }
      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) { e.preventDefault(); setView(viewBtn.dataset.view); return; }
      const productBtn = e.target.closest('[data-open-product]');
      if (productBtn) { e.preventDefault(); openProduct(productBtn.dataset.openProduct); return; }
      const addBtn = e.target.closest('[data-add]');
      if (addBtn) { e.preventDefault(); addToCart(addBtn.dataset.add); return; }
      const addDetail = e.target.closest('[data-add-detail]');
      if (addDetail) { addToCart(addDetail.dataset.addDetail, modalQty); closeLayer(); openCart(); return; }
      if (e.target.closest('[data-cart-open]')) { e.preventDefault(); openCart(); return; }
      if (e.target.closest('[data-cms-open]')) { e.preventDefault(); openCms(); return; }
      if (e.target.closest('[data-guide-open]')) { e.preventDefault(); openGuide(); return; }
      if (e.target.closest('[data-webhook-open]')) { e.preventDefault(); openWebhook(); return; }
      if (e.target.closest('[data-close-layer]')) { e.preventDefault(); closeLayer(); return; }
      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) { copyText(copyBtn.dataset.copy); return; }
      const simBtn = e.target.closest('[data-sim]');
      if (simBtn) { simulate(simBtn.dataset.sim); return; }
      const approve = e.target.closest('[data-approve]');
      if (approve) { approveOrder(approve.dataset.approve); return; }
      const receive = e.target.closest('[data-receive]');
      if (receive) { receiveBtn(receive.dataset.receive); return; }
      const manual = e.target.closest('[data-manual-order]');
      if (manual) { manualOrder(manual.dataset.manualOrder); return; }
      if (e.target.closest('[data-reconcile]')) { runReconcile(); return; }
      if (e.target.closest('[data-reset-demo]')) { resetDemo(); return; }
      if (e.target.closest('[data-reset-filter]')) { resetFilter(); return; }
      const qt = e.target.closest('[data-quick-search]');
      if (qt) { quickSearch(qt.dataset.quickSearch); return; }
      const mq = e.target.closest('[data-modal-qty]');
      if (mq) {
        if (!activeProduct) return;
        const p = P_BY_ID[activeProduct];
        modalQty = Math.max(p.pack, modalQty + (Number(mq.dataset.modalQty) * p.pack));
        updateModalQty();
        return;
      }
      const cq = e.target.closest('[data-cart-qty]');
      if (cq) { changeCartQty(cq.dataset.id, cq.dataset.cartQty === 'inc' ? 1 : -1); return; }
      const rm = e.target.closest('[data-cart-remove]');
      if (rm) { removeCart(rm.dataset.cartRemove); return; }
      const tab = e.target.closest('[data-guide-tab]');
      if (tab) {
        $$('[data-guide-tab]').forEach(b => {
          const on = b === tab;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        $$('[data-guide-panel]').forEach(p => p.classList.toggle('is-active', p.dataset.guidePanel === tab.dataset.guideTab));
        return;
      }
    });

    const backdrop = $('#layerBackdrop');
    if (backdrop) backdrop.addEventListener('click', () => closeLayer());

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeLayer();
        const mobile = $('[data-cab-mobile]');
        if (mobile) mobile.classList.remove('is-open');
        document.body.classList.remove('no-scroll');
      }
    });

    const menu = $('[data-cab-menu]');
    const mobileNav = $('[data-cab-mobile]');
    if (menu && mobileNav) {
      menu.addEventListener('click', () => {
        const open = mobileNav.classList.toggle('is-open');
        if (open) {
          const header = $('.cab-header');
          const top = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
          mobileNav.style.top = top + 'px';
          mobileNav.style.height = 'calc(100vh - ' + top + 'px)';
          mobileNav.style.maxHeight = 'calc(100vh - ' + top + 'px)';
        }
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        document.body.classList.toggle('no-scroll', open);
      });
      document.addEventListener('click', e => {
        if (!mobileNav.classList.contains('is-open')) return;
        if (e.target.closest('[data-cab-mobile]') || e.target.closest('[data-cab-menu]')) return;
        mobileNav.classList.remove('is-open');
        document.body.classList.remove('no-scroll');
        menu.setAttribute('aria-expanded', 'false');
      });
    }

    const headerSearch = $('#headerSearch');
    if (headerSearch) headerSearch.addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#headerSearchInput').value.trim();
      const cat = $('#headerCat').value;
      state.catalog.q = q;
      state.catalog.cat = CAT_BY_ID[cat] ? cat : 'all';
      save();
      setView('shop', { keepScroll: true });
      renderCatalog();
      scrollToCatalog();
    });

    const catSearch = $('#catalogSearch');
    if (catSearch) catSearch.addEventListener('input', () => {
      state.catalog.q = catSearch.value;
      save();
      renderCatalog();
    });

    const sort = $('#catalogSort');
    if (sort) sort.addEventListener('change', () => {
      state.catalog.sort = sort.value;
      save();
      renderCatalog();
    });

    const propSel = $('#propertySelect');
    if (propSel) propSel.addEventListener('change', () => {
      state.selected = propSel.value;
      state.cms.propertyCode = propDef(propSel.value).code;
      save();
      renderAll();
      updateSamples();
      toast(propDef(propSel.value).name + ' 재고로 전환했습니다.');
    });

    const autoToggle = $('#autoToggle');
    if (autoToggle) autoToggle.addEventListener('change', () => {
      currentProp().rules.auto = autoToggle.checked;
      save();
      if (autoToggle.checked) reconcile(state.selected);
      save();
      renderAll();
      toast(autoToggle.checked ? '자동발주를 켰습니다.' : '자동발주를 껐습니다. 기존 발주서는 유지됩니다.');
    });

    const rulesForm = $('#rulesForm');
    if (rulesForm) rulesForm.addEventListener('submit', e => {
      e.preventDefault();
      const lead = Math.max(1, Math.min(14, Number($('#leadTime').value) || 2));
      const limit = Math.max(0, Number($('#autoLimit').value) || 0);
      const cover = Math.max(1, Math.min(30, Number($('#coverageDays').value) || 14));
      const rules = currentProp().rules;
      rules.leadTime = lead; rules.autoLimit = limit; rules.coverageDays = cover;
      save();
      reconcile(state.selected);
      save();
      renderAll();
      toast('자동발주 규칙을 저장했습니다.');
    });

    const checkoutForm = $('#checkoutForm');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', submitCheckout);
      checkoutForm.addEventListener('input', e => { if (e.target.classList) e.target.classList.remove('is-invalid'); });
    }
    const checkoutBtn = $('#checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', openCheckout);

    const cmsForm = $('#cmsForm');
    if (cmsForm) cmsForm.addEventListener('submit', submitCms);
    const testBtn = $('#testConnection');
    if (testBtn) testBtn.addEventListener('click', testConnection);

    const makeEvent = $('#makeEvent');
    if (makeEvent) makeEvent.addEventListener('click', () => {
      const payload = buildEvent($('#webhookType').value, $('#webhookRoomType').value, $('#webhookRoomNo').value.trim() || '1203');
      $('#webhookPayload').value = JSON.stringify(payload, null, 2);
    });
    const runWebhook = $('#runWebhook');
    if (runWebhook) runWebhook.addEventListener('click', () => {
      let payload;
      try { payload = JSON.parse($('#webhookPayload').value); }
      catch (err) { showWebhookResult({ ok: false, error: 'JSON 파싱 오류: ' + err.message }, true); return; }
      const result = ingest(payload);
      showWebhookResult(result, !result.ok);
      if (result.ok) {
        save();
        renderAll();
        toast('CMS 이벤트를 처리했습니다. 재고·발주 현황을 확인하세요.');
      }
    });

    const installHash = () => {
      if (location.hash === '#auto') setView('auto');
      else if (location.hash === '#catalog' || location.hash === '#bundles') {
        setTimeout(() => scrollToSection(location.hash), 40);
      }
    };
    window.addEventListener('hashchange', () => {
      const hash = location.hash;
      if (hash === '#auto') setView('auto');
      else if (hash === '#catalog' || hash === '#bundles') {
        if (state.view !== 'shop') { state.view = 'shop'; save(); updateViewUI(); }
        setTimeout(() => scrollToSection(hash), 60);
      } else if (hash === '' || hash === '#shop') setView('shop');
    });
    installHash();
  }

  function approveOrder(id) {
    const prop = currentProp();
    const o = prop.orders.find(x => x.id === id);
    if (!o || o.status !== 'pending') return;
    o.status = 'approved';
    const p = P_BY_ID[o.sku];
    pushEvent(prop, 'order', '발주 승인 · ' + (p ? p.name : o.sku), o.id + ' · ' + won(o.amount), 'APPROVED');
    save(); renderAll(); toast(o.id + ' 발주를 승인했습니다.');
  }
  function receiveBtn(id) {
    const prop = currentProp();
    const o = prop.orders.find(x => x.id === id);
    if (!o) return;
    if (receiveOrder(state.selected, id)) {
      save(); renderAll();
      toast((P_BY_ID[o.sku] ? P_BY_ID[o.sku].name : o.sku) + ' ' + fmtQty(o.qty) + ' 입고 처리했습니다.');
    }
  }
  function manualOrder(sku) {
    const prop = currentProp();
    if (openOrder(prop, sku)) { toast('이미 진행 중인 발주가 있습니다.'); return; }
    const item = prop.inventory[sku];
    const p = P_BY_ID[sku];
    if (!item || !p) return;
    const target = targetFor(item, prop.rules);
    const qty = packQty(sku, Math.max(target - available(prop, sku), p.pack), p);
    const o = makeOrder(state.selected, sku, qty, false);
    save(); renderAll();
    if (o) toast(o.id + ' 발주서를 생성했습니다 · ' + won(o.amount));
  }
  function runReconcile() {
    const created = reconcile(state.selected);
    save(); renderAll();
    toast(created.length ? '재고 점검 완료 · 자동발주 ' + created.length + '건 생성' : '재고 점검 완료 · 새 발주 없음');
  }
  function resetDemo() {
    if (!window.confirm('모두의 캐비닛 데모 상태를 초기화할까요? 장바구니와 발주 내역이 삭제됩니다.')) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    location.href = location.pathname + (state.view === 'auto' ? '#auto' : '');
  }
  function resetFilter() {
    state.catalog = { cat: 'all', q: '', sort: 'recommend' };
    save(); renderCatalog();
  }
  function quickSearch(q) {
    state.catalog.q = q; state.catalog.cat = 'all';
    save(); setView('shop', { keepScroll: true }); renderCatalog();
    scrollToCatalog();
  }
  function showWebhookResult(result, isError) {
    const el = $('#webhookResult');
    if (!el) return;
    el.hidden = false;
    el.className = 'cab-webhook-result' + (isError ? ' is-error' : '');
    el.innerHTML = '<b>' + (result.ok ? '처리 완료' : '처리 실패') + '</b><pre>' + esc(JSON.stringify(result, null, 2)) + '</pre>';
  }

  /* ── public bridge ───────────────────────────────────────────── */
  window.ModuCabinetCMS = {
    version: '1.0',
    ingest: ingest,
    snapshot: function () { return JSON.parse(JSON.stringify(state)); },
    open: function (view) { setView(view); }
  };
  window.addEventListener('message', e => {
    const data = e.data;
    if (!data || data.type !== 'modu-cabinet:cms-event' || !data.payload) return;
    const result = ingest(data.payload);
    if (result.ok) { save(); renderAll(); }
  });
  document.addEventListener('cabinet:cms-event', e => {
    if (!e.detail) return;
    const result = ingest(e.detail);
    if (result.ok) { save(); renderAll(); }
  });

  /* ── boot ────────────────────────────────────────────────────── */
  initState();
  renderAll();
  bind();
})();
