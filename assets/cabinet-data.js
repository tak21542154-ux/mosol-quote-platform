/* 모두의 캐비닛 — B2B 숙박 비품 스토어 + CMS 자동발주 엔진 데이터
 * 금액은 VAT 포함 기획 예시 단가입니다. 실제 계약 단가는 공급 조건에 따라 확정합니다.
 */
(function () {
  const categories = [
    { id: 'all', label: '전체상품', short: '전체' },
    { id: 'linen', label: '린넨·침구', short: '린넨·침구' },
    { id: 'towel', label: '타월', short: '타월' },
    { id: 'amenity', label: '어메니티', short: '어메니티' },
    { id: 'supply', label: '청소·소모품', short: '청소·소모품' },
    { id: 'equipment', label: '객실 비품', short: '객실 비품' }
  ];

  const products = [
    {
      id: 'bath-towel', cat: 'towel', name: '호텔 배스타월 200g',
      spec: '70 × 140cm · 40수 · 200g', unit: '장', price: 3900, oldPrice: 4900, pack: 24,
      badge: '판매 1위', photo: 'assets/img/towel.jpg', pos: 'center 45%', auto: true,
      rating: 4.9, reviews: 312, sold: '이번 주 1,240장',
      desc: '세탁 100회 이상을 견디는 호텔 전용 40수 코마사 타월입니다. 객실 등급에 맞춰 배스·페이스·핸드를 같은 색상으로 납품합니다.'
    },
    {
      id: 'face-towel', cat: 'towel', name: '페이스타월 160g',
      spec: '40 × 80cm · 30수 · 160g', unit: '장', price: 1400, oldPrice: 1800, pack: 50,
      badge: '베스트', photo: 'assets/img/towel-face.jpg', auto: true,
      rating: 4.8, reviews: 208, sold: '이번 주 2,800장',
      desc: '객실 기본 세팅에 가장 많이 쓰이는 페이스 타월입니다. 무형광 원단과 이중 봉제로 보풀과 올 풀림을 줄였습니다.'
    },
    {
      id: 'hand-towel', cat: 'towel', name: '핸드타월 120g',
      spec: '30 × 60cm · 30수 · 120g', unit: '장', price: 1100, oldPrice: 1400, pack: 50,
      photo: 'assets/img/towel-hand.jpg', auto: true,
      rating: 4.7, reviews: 96, sold: '이번 주 940장',
      desc: '욕실 핸드타월과 공용 화장실 타월로 함께 쓰는 실속형입니다. 호텔·모텔·게스트하우스 공통 규격입니다.'
    },
    {
      id: 'linen-set', cat: 'linen', name: '호텔식 린넨 세트',
      spec: '시트 + 베개커버 2 + 이불커버', unit: '세트', price: 38000, oldPrice: 46000, pack: 10,
      badge: '리오더 1위', photo: 'assets/img/linen-bed.jpg', pos: 'center 40%', auto: true,
      rating: 4.9, reviews: 174, sold: '이번 주 320세트',
      desc: '300수 면 100% 호텔식 린넨 세트입니다. 침대 규격과 객실 등급을 확인해 사이즈별로 공급합니다. 첫 발주 시 샘플을 함께 보냅니다.'
    },
    {
      id: 'duvet-cover', cat: 'linen', name: '구스 이불커버',
      spec: 'SS / Q / K · 300수 · 사각지퍼', unit: '장', price: 46000, pack: 5,
      photo: 'assets/img/duvet-cover.jpg', auto: false,
      rating: 4.8, reviews: 62, sold: '이번 주 140장',
      desc: '구스 이불에 맞춘 300수 이불커버입니다. 사각지퍼와 4면 고정끈으로 객실 정리 시간을 줄입니다.'
    },
    {
      id: 'mattress-pad', cat: 'linen', name: '방수 매트리스 패드',
      spec: 'SS / Q / K · 사각 밴드', unit: '장', price: 19800, oldPrice: 24900, pack: 10,
      badge: '위생 필수', photo: 'assets/img/mattress-pad.jpg', auto: false,
      rating: 4.8, reviews: 118, sold: '이번 주 260장',
      desc: '매트리스 오염을 막는 3중 방수 패드입니다. 세탁 후에도 방수층이 유지되며, 객실 회전이 많은 숙소에 적합합니다.'
    },
    {
      id: 'pillow', cat: 'linen', name: '호텔 베개 + 커버',
      spec: '50 × 70cm · 마이크로화이버', unit: '세트', price: 12000, pack: 10,
      photo: 'assets/img/pillow.jpg', auto: false,
      rating: 4.7, reviews: 88, sold: '이번 주 180세트',
      desc: '복원력이 좋은 마이크로화이버 충전재와 순면 커버 세트입니다. 객실 등급별로 높이를 다르게 구성할 수 있습니다.'
    },
    {
      id: 'amenity-set', cat: 'amenity', name: '어메니티 5종 키트',
      spec: '샴푸·컨디셔너·바디워시·로션·비누', unit: '세트', price: 2300, oldPrice: 2900, pack: 12,
      badge: '자동발주', art: 'amenity', auto: true,
      rating: 4.8, reviews: 241, sold: '이번 주 3,600세트',
      desc: '객실 1실당 1세트로 세팅하는 5종 키트입니다. 무향·시트러스 향을 선택할 수 있고, 라벨에 지점 로고를 인쇄합니다.'
    },
    {
      id: 'slippers', cat: 'amenity', name: '객실 슬리퍼 (부직포)',
      spec: '250–280mm · 1회용 · 1켤레', unit: '켤레', price: 380, pack: 50,
      photo: null, art: 'slippers', auto: true,
      rating: 4.6, reviews: 156, sold: '이번 주 4,200켤레',
      desc: '바닥 미끄럼을 줄인 5mm 부직포 슬리퍼입니다. 흰색·회색·차콜 3색, 사이즈별 혼합 포장이 가능합니다.'
    },
    {
      id: 'water', cat: 'amenity', name: '객실 생수 500ml',
      spec: '500ml × 20병 · 무라벨', unit: '병', price: 280, pack: 20,
      photo: null, art: 'water', auto: true,
      rating: 4.9, reviews: 402, sold: '이번 주 8,600병',
      desc: '객실 세팅용 무라벨 생수입니다. 1박 기준 2병 세팅, 체크인 수량에 맞춰 자동 발주됩니다.'
    },
    {
      id: 'coffee', cat: 'amenity', name: '드립백 커피 10g',
      spec: '10g × 1봉 · 중배전', unit: '봉', price: 450, pack: 20,
      photo: null, art: 'coffee', auto: true,
      rating: 4.8, reviews: 137, sold: '이번 주 2,100봉',
      desc: '객실 티트레이용 드립백 커피입니다. 산미를 낮춘 중배전 블렌드로 호텔 객실에서 무난하게 쓰입니다.'
    },
    {
      id: 'toothbrush', cat: 'amenity', name: '칫솔·치약 키트',
      spec: '칫솔 + 치약 5g · 포장 포함', unit: '세트', price: 320, pack: 40,
      photo: null, art: 'toothbrush', auto: true,
      rating: 4.7, reviews: 193, sold: '이번 주 5,400세트',
      desc: '위생 포장된 1회용 칫솔·치약 키트입니다. 칫솔 색상 2종을 교차 포장해 객실별 구분이 쉽습니다.'
    },
    {
      id: 'toilet-paper', cat: 'supply', name: '3겹 호텔 화장지 30m',
      spec: '30m × 30롤 · 3겹', unit: '롤', price: 900, pack: 12,
      photo: null, art: 'toilet', auto: true,
      rating: 4.9, reviews: 276, sold: '이번 주 1,800롤',
      desc: '객실 욕실용 3겹 화장지입니다. 롤당 30m로 교체 주기가 길고, 무형광 펄프를 사용했습니다.'
    },
    {
      id: 'tissue', cat: 'supply', name: '객실 미용티슈 250매',
      spec: '250매 × 1박스 · 3겹', unit: '박스', price: 1100, pack: 12,
      photo: null, art: 'tissue', auto: true,
      rating: 4.7, reviews: 84, sold: '이번 주 620박스',
      desc: '객실 데스크·욕실에 배치하는 3겹 미용티슈입니다. 슬림 박스로 좁은 객실에도 맞습니다.'
    },
    {
      id: 'laundry-bag', cat: 'supply', name: '세탁물 수거백',
      spec: '40 × 50cm · 부직포 · 1회용', unit: '장', price: 250, pack: 50,
      photo: null, art: 'laundry', auto: true,
      rating: 4.5, reviews: 61, sold: '이번 주 1,100장',
      desc: '객실 린넨 수거와 세탁물 분류에 쓰는 부직포 백입니다. 지점명·세탁일 인쇄 옵션이 있습니다.'
    },
    {
      id: 'trash-bag', cat: 'supply', name: '객실 쓰레기봉투 20L',
      spec: '20L × 100장 · 두께 0.03mm', unit: '장', price: 90, pack: 100,
      photo: null, art: 'trash', auto: true,
      rating: 4.6, reviews: 73, sold: '이번 주 6,400장',
      desc: '객실·공용 구역 쓰레기통에 맞는 20L 봉투입니다. 잘 찢어지지 않는 LLDPE 소재입니다.'
    },
    {
      id: 'cleaning-spray', cat: 'supply', name: '다목적 세정제 4L',
      spec: '4L × 1통 · 중성 세제', unit: '통', price: 12000, pack: 4,
      photo: null, art: 'spray', auto: true,
      rating: 4.8, reviews: 54, sold: '이번 달 180통',
      desc: '욕실·타일·가구에 쓰는 중성 세정제입니다. 희석 1:40 기준으로 4L 한 통에 약 160L를 만들 수 있습니다.'
    },
    {
      id: 'gloves', cat: 'supply', name: '니트릴 장갑 100매',
      spec: 'M / L · 100매 · 무분말', unit: '박스', price: 6500, pack: 10,
      photo: null, art: 'gloves', auto: true,
      rating: 4.9, reviews: 147, sold: '이번 달 520박스',
      desc: '객실 정리와 세탁 분류에 쓰는 무분말 니트릴 장갑입니다. M·L 사이즈를 혼합 주문할 수 있습니다.'
    },
    {
      id: 'kettle', cat: 'equipment', name: '객실 전기포트 1.7L',
      spec: '1.7L · 스테인리스 · 자동 전원 차단', unit: '대', price: 29000, pack: 1,
      photo: null, art: 'kettle', auto: false,
      rating: 4.7, reviews: 45, sold: '이번 달 210대',
      desc: '객실 티트레이에 맞는 1.7L 전기포트입니다. 무선 본체와 자동 전원 차단, 과열 방지 기능을 포함합니다.'
    },
    {
      id: 'bathrobe', cat: 'equipment', name: '호텔 바스로브',
      spec: '와플 · FREE · 1벌', unit: '벌', price: 32000, pack: 5,
      photo: null, art: 'bathrobe', auto: false,
      rating: 4.8, reviews: 39, sold: '이번 달 160벌',
      desc: '스위트·프리미엄 객실에 세팅하는 와플 바스로브입니다. 세탁 후에도 형태가 유지되는 이중 봉제입니다.'
    }
  ];

  const kits = {
    standard: {
      'bath-towel': 2, 'face-towel': 2, 'hand-towel': 1, 'linen-set': 1, 'amenity-set': 1,
      'slippers': 2, 'water': 2, 'coffee': 2, 'toothbrush': 2, 'toilet-paper': 0.35,
      'tissue': 0.2, 'laundry-bag': 0.2, 'trash-bag': 1
    },
    deluxe: {
      'bath-towel': 4, 'face-towel': 2, 'hand-towel': 2, 'linen-set': 1, 'amenity-set': 1,
      'slippers': 2, 'water': 2, 'coffee': 2, 'toothbrush': 2, 'toilet-paper': 0.4,
      'tissue': 0.25, 'laundry-bag': 0.3, 'trash-bag': 1
    },
    suite: {
      'bath-towel': 4, 'face-towel': 4, 'hand-towel': 2, 'linen-set': 2, 'amenity-set': 2,
      'slippers': 4, 'water': 4, 'coffee': 4, 'toothbrush': 4, 'toilet-paper': 0.6,
      'tissue': 0.4, 'laundry-bag': 0.4, 'trash-bag': 2
    }
  };

  const roomTypes = [
    { id: 'standard', name: '스탠다드', short: 'STD' },
    { id: 'deluxe', name: '디럭스', short: 'DLX' },
    { id: 'suite', name: '스위트', short: 'STE' }
  ];

  const properties = [
    {
      code: 'GN', id: 'gangnam', name: '모두의 호텔 강남', short: '강남점',
      address: '서울 강남구 테헤란로', rooms: 42, checkedIn: 18, sold: 21,
      inventory: {
        'bath-towel': { onHand: 96, safety: 100, target: 200, avg: 14 },
        'face-towel': { onHand: 180, safety: 120, target: 360, avg: 20 },
        'hand-towel': { onHand: 80, safety: 60, target: 200, avg: 8 },
        'linen-set': { onHand: 64, safety: 40, target: 120, avg: 9 },
        'amenity-set': { onHand: 42, safety: 60, target: 180, avg: 12 },
        'slippers': { onHand: 240, safety: 120, target: 480, avg: 18 },
        'water': { onHand: 66, safety: 72, target: 240, avg: 16 },
        'coffee': { onHand: 150, safety: 100, target: 300, avg: 14 },
        'toothbrush': { onHand: 110, safety: 80, target: 240, avg: 14 },
        'toilet-paper': { onHand: 90, safety: 60, target: 180, avg: 7 },
        'tissue': { onHand: 70, safety: 50, target: 160, avg: 6 },
        'laundry-bag': { onHand: 120, safety: 80, target: 240, avg: 10 },
        'trash-bag': { onHand: 500, safety: 300, target: 1000, avg: 30 },
        'cleaning-spray': { onHand: 8, safety: 6, target: 24, avg: 0.8 },
        'gloves': { onHand: 20, safety: 12, target: 48, avg: 1.2 }
      },
      reservations: [
        { id: 'R-1108', roomNo: '1108', roomType: 'standard', nights: 1, guests: 2 },
        { id: 'R-902', roomNo: '902', roomType: 'deluxe', nights: 2, guests: 2 },
        { id: 'R-1501', roomNo: '1501', roomType: 'suite', nights: 1, guests: 2 }
      ],
      seedEvents: [
        { at: '15:02', type: 'checkin', title: '체크인 1203호 · 스탠다드', detail: '어메니티·타월 13종 자동 차감' },
        { at: '14:48', type: 'checkin', title: '체크인 805호 · 디럭스', detail: '어메니티·타월 13종 자동 차감' },
        { at: '14:21', type: 'sale', title: '객실 판매 1108호 · 스탠다드', detail: '예약 확정 · 재고 13종 예약' },
        { at: '13:57', type: 'checkin', title: '체크인 502호 · 스탠다드', detail: '어메니티·타월 13종 자동 차감' },
        { at: '13:30', type: 'system', title: '안전재고 점검 완료', detail: '부족 3종 감지 · 자동발주 검토' },
        { at: '12:40', type: 'checkin', title: '체크인 704호 · 스위트', detail: '어메니티·타월 13종 자동 차감' }
      ]
    },
    {
      code: 'BS', id: 'busan', name: '모두의 호텔 부산', short: '부산점',
      address: '부산 해운대구 해운대로', rooms: 28, checkedIn: 9, sold: 12,
      inventory: {
        'bath-towel': { onHand: 54, safety: 60, target: 140, avg: 8 },
        'face-towel': { onHand: 120, safety: 80, target: 240, avg: 12 },
        'hand-towel': { onHand: 48, safety: 40, target: 120, avg: 5 },
        'linen-set': { onHand: 32, safety: 24, target: 80, avg: 6 },
        'amenity-set': { onHand: 36, safety: 40, target: 120, avg: 7 },
        'slippers': { onHand: 160, safety: 80, target: 320, avg: 10 },
        'water': { onHand: 60, safety: 48, target: 160, avg: 10 },
        'coffee': { onHand: 90, safety: 60, target: 200, avg: 8 },
        'toothbrush': { onHand: 70, safety: 50, target: 160, avg: 8 },
        'toilet-paper': { onHand: 60, safety: 40, target: 120, avg: 4 },
        'tissue': { onHand: 40, safety: 30, target: 100, avg: 3 },
        'laundry-bag': { onHand: 80, safety: 50, target: 160, avg: 6 },
        'trash-bag': { onHand: 300, safety: 200, target: 600, avg: 18 },
        'cleaning-spray': { onHand: 6, safety: 4, target: 16, avg: 0.5 },
        'gloves': { onHand: 14, safety: 8, target: 32, avg: 0.8 }
      },
      reservations: [
        { id: 'R-301', roomNo: '301', roomType: 'standard', nights: 1, guests: 2 },
        { id: 'R-705', roomNo: '705', roomType: 'deluxe', nights: 3, guests: 2 }
      ],
      seedEvents: [
        { at: '14:36', type: 'checkin', title: '체크인 301호 · 스탠다드', detail: '어메니티·타월 13종 자동 차감' },
        { at: '13:52', type: 'checkin', title: '체크인 608호 · 디럭스', detail: '어메니티·타월 13종 자동 차감' },
        { at: '13:11', type: 'sale', title: '객실 판매 705호 · 디럭스', detail: '예약 확정 · 재고 13종 예약' },
        { at: '12:20', type: 'system', title: '안전재고 점검 완료', detail: '부족 2종 감지 · 자동발주 검토' }
      ]
    }
  ];

  const bundles = [
    {
      id: 'hotel', label: 'HOTEL', name: '호텔 · 리조트', rooms: '40실 이상',
      copy: '등급별 린넨과 어메니티를 객실 타입에 맞춰 세팅합니다.',
      items: ['300수 린넨 세트', '배스·페이스 타월', '5종 어메니티 키트'],
      image: 'assets/img/bundle-hotel.jpg', cat: 'linen'
    },
    {
      id: 'motel', label: 'MOTEL', name: '모텔 · 비즈니스', rooms: '20–40실',
      copy: '회전이 빠른 객실에 맞춘 실속형 타월과 소모품 구성입니다.',
      items: ['실속형 타월 3종', '생수·커피 세팅', '객실 소모품 자동발주'],
      image: 'assets/img/bundle-motel.jpg', cat: 'towel'
    },
    {
      id: 'guest', label: 'GUEST HOUSE', name: '게스트하우스 · 펜션', rooms: '10–20실',
      copy: '소량 발주와 샘플 테스트로 시작하는 운영형 구성입니다.',
      items: ['소량 혼합 포장', '어메니티 샘플', '셀프 체크인 비품'],
      image: 'assets/img/bundle-guesthouse.jpg', cat: 'amenity'
    }
  ];

  const notices = [
    { date: '12.04', title: '12월 린넨·타월 동절기 배송 일정 안내', tag: '배송' },
    { date: '12.02', title: 'CMS 자동발주 연동 지점 모집 · 구축비 면제', tag: '자동발주' },
    { date: '11.28', title: '호텔 어메니티 5종 키트 리뉴얼 · 샘플 신청', tag: '상품' }
  ];

  window.CABINET_DATA = { categories, products, kits, roomTypes, properties, bundles, notices };
})();
