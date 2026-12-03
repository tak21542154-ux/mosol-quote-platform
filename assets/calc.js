/* 모두의 솔루션 — 견적 계산 엔진 */
(function () {
  const D = window.SOLUTION_DATA;
  const productMap = Object.fromEntries(D.products.map(function (p) { return [p.id, p]; }));
  const serviceMap = Object.fromEntries(D.services.map(function (s) { return [s.id, s]; }));
  const carrierMap = Object.fromEntries(D.carriers.map(function (c) { return [c.id, c]; }));

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function product(id) {
    return productMap[id] || null;
  }

  function option(p, key) {
    if (!p) return null;
    return p.options.find(function (o) { return o.key === key; }) || p.options[0];
  }

  function num(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function clampPyeong(value) {
    return Math.max(1, Math.min(100, Math.round(num(value, 10))));
  }

  function servicePrice(id, pyeong) {
    const s = serviceMap[id];
    if (!s) return 0;
    const keys = Object.keys(s.prices).map(Number).sort(function (a, b) { return a - b; });
    let picked = keys[0];
    keys.forEach(function (k) { if (pyeong >= k) picked = k; });
    return s.prices[picked];
  }

  function tvSizeFor(pyeong) {
    if (pyeong >= 15) return 75;
    if (pyeong >= 10) return 65;
    if (pyeong >= 8) return 55;
    if (pyeong >= 5) return 50;
    return 43;
  }

  function recommendFor(map, pyeong, fallback) {
    const keys = Object.keys(map).map(Number).sort(function (a, b) { return a - b; });
    let picked = keys[0];
    keys.forEach(function (k) { if (pyeong >= k) picked = k; });
    return map[picked] || fallback;
  }

  function recommendConfig(pyeong, kind) {
    const p = clampPyeong(pyeong);
    const tvGroup = Object.keys(D.tvRecommend).map(function (k) { return D.tvRecommend[k]; })
      .find(function (g) { return g.size === tvSizeFor(p); });
    const tvId = tvGroup ? tvGroup.primary : 'TV65_SS';
    const airId = recommendFor(D.airRecommend, p, 'AP1023F');
    const purifierId = recommendFor(D.purifierRecommend, p, 'CP7211N');
    const isCommon = kind === 'common';
    return {
      rental: {
        purifier: { id: purifierId, opt: 'visit36' },
        air: { id: airId, opt: 'visit36' },
        bidet: isCommon ? null : { id: p >= 15 ? 'BA52B' : 'BA52A', opt: 'visit36' },
        massage: null,
        lighting: { id: 'LIGHT_MOOD', opt: 'visit36' },
        speaker: null,
        aircon: { id: isCommon ? 'AC_STAND' : 'AC_SYSTEM', opt: 'visit36' },
        refrigerator: null,
        laundry: null,
        styler: null,
        cleaner: null,
        climate: null,
        kitchen: null
      },
      tv: tvId ? { id: tvId, opt: 'visit36' } : null,
      services: { linen: !isCommon, care: !isCommon, network: !isCommon, fnb: false },
      network: { carrier: 'lg', plan: 'lg500', addons: [] },
      extras: []
    };
  }

  function defaultRoom(r) {
    const kind = r.kind === 'common' ? 'common' : 'room';
    const config = clone(r.config || recommendConfig(r.pyeong, kind));
    if (!config.network) config.network = { carrier: 'lg', plan: 'lg500', addons: [] };
    if (!Array.isArray(config.extras)) config.extras = [];
    if (r.tv !== undefined) config.tv = r.tv ? clone(r.tv) : null;
    return {
      id: r.id, kind: kind, label: r.label, pyeong: r.pyeong, grade: r.grade,
      count: Math.max(0, Math.min(500, Number(r.count) || 0)),
      fixed: !!r.fixed, templateId: r.templateId || r.id
    };
  }

  function snapRate(value) {
    const allowed = [0.07, 0.09, 0.12, 0.15];
    const n = Number(value);
    if (!Number.isFinite(n)) return D.meta.cardRate;
    return allowed.reduce(function (best, cur) {
      return Math.abs(cur - n) < Math.abs(best - n) ? cur : best;
    }, allowed[0]);
  }

  function defaultState() {
    const rooms = D.rooms.map(defaultRoom);
    D.commonTemplates.forEach(function (t) {
      rooms.push(defaultRoom({
        id: 'c_' + t.id, kind: 'common', templateId: t.id,
        label: t.label, pyeong: t.pyeong, grade: t.grade, count: t.count,
        config: t.config, tv: t.tv
      }));
    });
    const configs = {};
    rooms.forEach(function (room) {
      if (room.kind === 'common') {
        const t = D.commonTemplates.find(function (x) { return x.id === room.templateId; });
        configs[room.id] = clone(t && t.config ? t.config : recommendConfig(room.pyeong, 'common'));
        if (t && t.tv !== undefined) configs[room.id].tv = t.tv ? clone(t.tv) : null;
      } else {
        const base = D.rooms.find(function (x) { return x.id === room.id; });
        configs[room.id] = clone(base && base.config ? base.config : recommendConfig(room.pyeong, 'room'));
      }
      configs[room.id] = normalizeConfig(configs[room.id], room);
    });
    return { rooms: rooms, configs: configs, rate: D.meta.cardRate, budget: null, fnb: false };
  }

  function normalizeRoom(input, fallback) {
    const kind = input && input.kind === 'common' ? 'common' : 'room';
    const p = clampPyeong(input && input.pyeong !== undefined ? input.pyeong : fallback && fallback.pyeong);
    const id = String(input && input.id ? input.id : (fallback && fallback.id) || ('r' + Date.now() + Math.random().toString(36).slice(2, 5)));
    return {
      id: id,
      kind: kind,
      label: String((input && input.label) || (fallback && fallback.label) || (p + '평형')),
      pyeong: p,
      grade: String((input && input.grade) || (fallback && fallback.grade) || '커스텀'),
      count: Math.max(0, Math.min(500, Number(input && input.count) || 0)),
      fixed: !!(input && input.fixed) || !!(fallback && fallback.fixed),
      templateId: (input && input.templateId) || (fallback && fallback.templateId) || (kind === 'common' ? 'lobby' : '')
    };
  }

  function normalizeConfig(cfg, room) {
    const fallback = recommendConfig(room.pyeong, room.kind);
    const out = cfg && cfg.rental && cfg.services ? clone(cfg) : fallback;
    if (!out.rental || typeof out.rental !== 'object') out.rental = fallback.rental;
    ['purifier', 'air', 'bidet', 'massage', 'lighting', 'speaker', 'aircon', 'refrigerator', 'laundry', 'styler', 'cleaner', 'climate', 'kitchen'].forEach(function (slot) {
      if (out.rental[slot] === undefined) out.rental[slot] = fallback.rental[slot];
      if (out.rental[slot] && !out.rental[slot].opt) out.rental[slot].opt = 'visit36';
    });
    if (out.tv === undefined && room.kind !== 'common') out.tv = fallback.tv;
    if (!out.services) out.services = fallback.services;
    if (!out.network) out.network = { carrier: 'lg', plan: 'lg500', addons: [] };
    if (!Array.isArray(out.network.addons)) out.network.addons = [];
    if (!Array.isArray(out.extras)) out.extras = [];
    return out;
  }

  function normalizeState(input) {
    const base = defaultState();
    if (!input || !Array.isArray(input.rooms) || !input.rooms.length) return base;

    const rooms = [];
    input.rooms.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      const fallback = base.rooms.find(function (r) { return r.id === raw.id; });
      const room = normalizeRoom(raw, fallback);
      if (rooms.some(function (r) { return r.id === room.id; })) return;
      rooms.push(room);
    });
    if (!rooms.some(function (r) { return r.id === 'rs'; })) {
      rooms.push(base.rooms.find(function (r) { return r.id === 'rs'; }));
    }

    const configs = {};
    rooms.forEach(function (room) {
      const saved = input.configs && input.configs[room.id];
      configs[room.id] = normalizeConfig(saved, room);
    });

    return {
      rooms: rooms,
      configs: configs,
      rate: snapRate(input.rate),
      budget: input.budget === null || input.budget === '' || input.budget === undefined ? null : Math.max(0, Number(input.budget) || 0),
      fnb: !!input.fnb
    };
  }

  function networkSelection(config) {
    const net = config.network || { carrier: 'lg', plan: 'lg500', addons: [] };
    const carrier = carrierMap[net.carrier] || D.carriers[0];
    const plan = carrier.plans.find(function (p) { return p.id === net.plan; }) || carrier.plans[0];
    const addons = (Array.isArray(net.addons) ? net.addons : []).map(function (id) {
      return carrier.addons.find(function (a) { return a.id === id; });
    }).filter(Boolean);
    return { carrier: carrier, plan: plan, addons: addons };
  }

  function calcRoom(room, config, rate) {
    const lines = [];
    let rental = 0;
    let tv = 0;
    let services = 0;
    let cardTotal = 0;
    let pending = 0;
    const r = typeof rate === 'number' ? rate : D.meta.cardRate;

    Object.keys(D.slots).forEach(function (slot) {
      const sel = slot === 'tv' ? config.tv : config.rental[slot];
      if (!sel || !sel.id || sel.id === 'none') return;
      const p = product(sel.id);
      if (!p) return;
      const o = option(p, sel.opt);
      const eligible = p.cardEligible !== false;
      const isPending = !o || typeof o.price !== 'number';
      const price = isPending ? 0 : o.price;
      const cardPrice = isPending ? 0 : (eligible ? cardPriceOf(price, r) : price);
      lines.push({
        cat: p.cat === 'tv' ? 'tv' : 'rental', slot: slot, label: p.catLabel + ' ' + p.name,
        detail: o ? o.label : '상담 견적', price: price, cardPrice: cardPrice, eligible: eligible,
        product: p, optionKey: o ? o.key : '', pending: isPending
      });
      if (isPending) {
        pending += 1;
      } else {
        if (p.cat === 'tv') tv += price;
        else rental += price;
        cardTotal += cardPrice;
      }
    });

    if (config.services && config.services.network) {
      const net = networkSelection(config);
      const parts = [net.plan].concat(net.addons);
      let netNormal = 0;
      let netCard = 0;
      let netPending = false;
      parts.forEach(function (part) {
        if (!part) return;
        if (typeof part.price !== 'number') { netPending = true; return; }
        netNormal += part.price;
        netCard += part.cardEligible === false ? part.price : cardPriceOf(part.price, r);
      });
      services += netNormal;
      cardTotal += netCard;
      lines.push({
        cat: 'network', slot: 'network', label: '통신·인터넷 ' + net.carrier.name,
        detail: net.plan.name + (net.addons.length ? ' 외 ' + net.addons.length + '개' : ''),
        price: netNormal, cardPrice: netCard, eligible: true,
        product: null, optionKey: '', pending: netPending
      });
      if (netPending) pending += 1;
    }

    return {
      lines: lines, rental: rental, tv: tv, services: services,
      total: rental + tv + services, cardTotal: cardTotal, pending: pending
    };
  }

  function cardPriceOf(price, rate) {
    return Math.round(price * (10000 - Math.round(rate * 10000)) / 10000);
  }

  function buildQuote(state) {
    const rate = typeof state.rate === 'number' ? state.rate : D.meta.cardRate;
    const rows = state.rooms
      .filter(function (room) { return room.count > 0; })
      .map(function (room) {
        const cfg = normalizeConfig(state.configs[room.id], room);
        const calc = calcRoom(room, cfg, rate);
        return {
          room: room, config: cfg, lines: calc.lines, rental: calc.rental, tv: calc.tv,
          services: calc.services, unit: calc.total, cardUnit: calc.cardTotal,
          count: room.count, monthly: calc.total * room.count,
          cardMonthly: calc.cardTotal * room.count, pending: calc.pending
        };
      });

    const roomRows = rows.filter(function (r) { return r.room.kind !== 'common'; });
    const commonRows = rows.filter(function (r) { return r.room.kind === 'common'; });
    let normal = rows.reduce(function (sum, r) { return sum + r.monthly; }, 0);
    let card = rows.reduce(function (sum, r) { return sum + r.cardMonthly; }, 0);
    const roomNormal = roomRows.reduce(function (sum, r) { return sum + r.monthly; }, 0);
    const totalRooms = roomRows.reduce(function (sum, r) { return sum + r.count; }, 0);
    const commonCount = commonRows.reduce(function (sum, r) { return sum + r.count; }, 0);
    const pending = rows.reduce(function (sum, r) { return sum + r.pending; }, 0);

    const cats = {};
    const catsCard = {};
    rows.forEach(function (r) {
      r.lines.forEach(function (line) {
        cats[line.cat] = (cats[line.cat] || 0) + line.price * r.count;
        catsCard[line.cat] = (catsCard[line.cat] || 0) + line.cardPrice * r.count;
      });
    });

    return {
      rows: rows,
      roomRows: roomRows,
      commonRows: commonRows,
      normal: normal,
      card: card,
      save: normal - card,
      rate: rate,
      totalRooms: totalRooms,
      commonCount: commonCount,
      perRoom: totalRooms ? Math.round(roomNormal / totalRooms) : 0,
      perRoomCard: totalRooms ? Math.round(roomCards(roomRows) / totalRooms) : 0,
      cats: cats,
      catsCard: catsCard,
      pending: pending
    };
  }

  function roomCards(rows) {
    return rows.reduce(function (sum, r) { return sum + r.cardMonthly; }, 0);
  }

  function format(n) {
    return Math.round(Number(n) || 0).toLocaleString('ko-KR');
  }

  function won(n) {
    return format(n) + '원';
  }

  function priceText(n) {
    return typeof n === 'number' ? won(n) : '상담';
  }

  function productsFor(slot) {
    const meta = D.slots[slot];
    if (!meta) return [];
    return D.products.filter(function (p) { return p.cat === meta.cat; });
  }

  function serviceFor(id) {
    return serviceMap[id] || null;
  }

  function roomById(state, id) {
    return state.rooms.find(function (r) { return r.id === id; }) || null;
  }

  function applySharedToAll(state, sourceId) {
    const source = state.configs[sourceId];
    const sourceRoom = state.rooms.find(function (r) { return r.id === sourceId; });
    if (!source || !sourceRoom) return;
    state.rooms.forEach(function (room) {
      if (room.id === sourceId) return;
      if (room.kind !== sourceRoom.kind) return;
      const cfg = state.configs[room.id];
      cfg.services = clone(source.services);
      cfg.network = clone(source.network || { carrier: 'lg', plan: 'lg500', addons: [] });
      cfg.extras = Array.isArray(source.extras) ? source.extras.slice() : [];
    });
  }

  function summaryLine(config) {
    const parts = [];
    ['tv', 'purifier', 'air', 'bidet', 'massage', 'lighting', 'speaker', 'aircon', 'refrigerator', 'laundry', 'styler', 'cleaner', 'climate', 'kitchen'].forEach(function (slot) {
      const sel = slot === 'tv' ? config.tv : config.rental[slot];
      if (!sel || !sel.id || sel.id === 'none') return;
      const p = product(sel.id);
      if (p) parts.push(p.name);
    });
    return parts.join(' · ');
  }

  function cardPrice(price, eligible, rate) {
    if (eligible === false) return price;
    const r = typeof rate === 'number' ? rate : D.meta.cardRate;
    return cardPriceOf(price, r);
  }

  function tvOptionsFor(pyeong, rate) {
    const key = pyeong >= 15 ? 15 : pyeong >= 10 ? 10 : pyeong >= 8 ? 8 : 5;
    const group = D.tvRecommend[key];
    if (!group) return [];
    const badges = ['추천', '프리미엄', '대안'];
    return [group.primary, group.premium, group.alt].map(function (id, index) {
      const p = product(id);
      if (!p) return null;
      const o = option(p, p.options[0].key);
      return {
        product: p, option: o, normal: o.price,
        card: typeof o.price === 'number' ? cardPrice(o.price, p.cardEligible !== false, rate) : null,
        badge: badges[index]
      };
    }).filter(Boolean);
  }

  function tvOptions(room, rate) {
    return tvOptionsFor(room.pyeong, rate);
  }

  window.SolutionCalc = {
    clone: clone,
    defaultState: defaultState,
    normalizeState: normalizeState,
    normalizeConfig: normalizeConfig,
    calcRoom: calcRoom,
    buildQuote: buildQuote,
    snapRate: snapRate,
    product: product,
    option: option,
    servicePrice: servicePrice,
    serviceFor: serviceFor,
    productsFor: productsFor,
    roomById: roomById,
    applySharedToAll: applySharedToAll,
    summaryLine: summaryLine,
    cardPrice: cardPrice,
    tvOptions: tvOptions,
    tvOptionsFor: tvOptionsFor,
    recommendConfig: recommendConfig,
    networkSelection: networkSelection,
    priceText: priceText,
    format: format,
    won: won
  };
})();
