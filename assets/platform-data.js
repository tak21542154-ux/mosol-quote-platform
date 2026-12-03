/* 모두의 솔루션 B2B 플랫폼 — 카탈로그 데이터
 * 금액은 기획 예시입니다. 실제 B2B 단가는 객실 수·계약 조건 상담에서 확정합니다.
 */
(function () {
  const categories = [
    { id: 'all', label: '전체' },
    { id: 'bedding', label: '침구·린넨' },
    { id: 'mattress', label: '매트리스' },
    { id: 'appliance', label: '가전' },
    { id: 'cleaning', label: '청소' },
    { id: 'laundry', label: '세탁' },
    { id: 'telecom', label: '통신·인터넷' },
    { id: 'insurance', label: '보험' },
    { id: 'operating', label: '운영 서비스' },
    { id: 'amenity', label: '소모품·어메니티' },
    { id: 'fb', label: '호텔토랑' }
  ];

  const products = [
    {
      id: 'linen-set', cat: 'bedding', catLabel: '침구·린넨', name: '호텔식 린넨 세트',
      desc: '시트·베개커버·이불커버를 객실 규격에 맞춰 공급합니다.',
      price: 13900, priceLabel: '월 13,900원~', mode: '렌탈·구매',
      image: 'assets/img/linen-bed.jpg', photo: true, badge: '호텔식',
      note: '10평형 기준 · 세탁 구독 별도'
    },
    {
      id: 'mattress', cat: 'mattress', catLabel: '매트리스', name: '호텔 매트리스',
      desc: '객실 등급과 침대 규격에 맞는 매트리스를 렌탈 또는 판매합니다.',
      price: 39000, priceLabel: '월 39,000원~', mode: '렌탈·구매',
      image: 'assets/img/mattress.jpg', photo: true, badge: '객실 등급별',
      note: '사이즈·스펙 상담 후 확정'
    },
    {
      id: 'pillow', cat: 'bedding', catLabel: '침구·린넨', name: '베개·커버 세트',
      desc: '객실 타입별 베개와 커버를 묶어서 공급합니다.',
      price: 4900, priceLabel: '월 4,900원~', mode: '렌탈·구매',
      image: 'assets/img/linen-bed.jpg', photo: true, badge: '객실 기본',
      note: '1객실 기준 · 최소 수량 상담'
    },
    {
      id: 'towel', cat: 'bedding', catLabel: '침구·린넨', name: '호텔 타월 세트',
      desc: '배스·핸드·페이스 타월을 호텔 기준으로 공급합니다.',
      price: 2900, priceLabel: '월 2,900원~', mode: '렌탈·구매',
      image: 'assets/img/towel.jpg', photo: true, badge: '호텔식',
      note: '1객실 기준 · 세탁 구독 연계'
    },
    {
      id: 'duvet', cat: 'bedding', catLabel: '침구·린넨', name: '이불·패드 세트',
      desc: '객실 온도와 등급에 맞는 이불·매트리스 패드를 구성합니다.',
      price: 7900, priceLabel: '월 7,900원~', mode: '렌탈·구매',
      image: 'assets/img/linen-bed.jpg', photo: true, badge: '등급별',
      note: '객실 규격 확인 후 공급'
    },
    {
      id: 'protector', cat: 'bedding', catLabel: '침구·린넨', name: '매트리스 프로텍터',
      desc: '오염과 마모를 줄이는 방수 프로텍터입니다.',
      price: 3900, priceLabel: '월 3,900원~', mode: '구매',
      image: 'assets/img/mattress.jpg', photo: true, badge: '위생',
      note: '객실 교체 주기 상담'
    },
    {
      id: 'chp7211n', cat: 'appliance', catLabel: '가전', name: '객실용 직수 정수기',
      desc: '냉·온정과 자동 UV 살균. 숙박업 특별 단가 모델입니다.',
      price: 19690, priceLabel: '월 19,690원~', mode: '렌탈',
      image: 'assets/img/cp7211n.png', photo: false, badge: '예시 모델',
      note: 'CHP-7211N 예시 · 방문관리 36개월'
    },
    {
      id: 'ap1023f', cat: 'appliance', catLabel: '가전', name: '10평형 공기청정기',
      desc: '10평형 객실에 맞춘 공기청정기. 필터 관리를 포함합니다.',
      price: 9900, priceLabel: '월 9,900원~', mode: '렌탈',
      image: 'assets/img/ap1023f.png', photo: false, badge: '예시 모델',
      note: 'AP-1023F 예시 · 방문관리 36개월'
    },
    {
      id: 'ba52', cat: 'appliance', catLabel: '가전', name: '객실용 비데',
      desc: '객실 욕실에 맞춘 비데. 설치 환경 확인 후 제안합니다.',
      price: 8360, priceLabel: '월 8,360원~', mode: '렌탈',
      image: 'assets/img/ba52.png', photo: false, badge: '예시 모델',
      note: 'BA52-A 예시 · 객실 1실 기준'
    },
    {
      id: 'tv65', cat: 'appliance', catLabel: '가전', name: '65인치 호텔 TV',
      desc: '10평형 이상 객실에 맞는 4K 호텔 TV입니다.',
      price: 25900, priceLabel: '월 25,900원~', mode: '렌탈',
      image: 'assets/img/tv-65.jpg', photo: false, badge: 'TV',
      note: '36개월 기준 · 모델 상담'
    },
    {
      id: 'washer', cat: 'appliance', catLabel: '가전', name: '공용 드럼세탁기 15kg',
      desc: '공용 세탁실에 맞춘 대용량 드럼세탁기입니다.',
      price: 39000, priceLabel: '월 39,000원~', mode: '렌탈',
      image: 'assets/img/washer-lg.jpg', photo: false, badge: '공용',
      note: '공용 1곳 기준'
    },
    {
      id: 'dryer', cat: 'appliance', catLabel: '가전', name: '공용 건조기 10kg',
      desc: '린넨 건조와 공용 세탁실 운영을 위한 건조기입니다.',
      price: 35000, priceLabel: '월 35,000원~', mode: '렌탈',
      image: 'assets/img/dryer-samsung.png', photo: false, badge: '공용',
      note: '공용 1곳 기준'
    },
    {
      id: 'aircon', cat: 'appliance', catLabel: '가전', name: '객실 벽걸이 에어컨',
      desc: '객실 면적과 배관 조건에 맞춰 냉방 설비를 제안합니다.',
      price: 39000, priceLabel: '월 39,000원~', mode: '렌탈',
      image: 'assets/img/ac-lg-wall.jpg', photo: false, badge: '설치형',
      note: '배관·전원 조건 확인'
    },
    {
      id: 'massage', cat: 'appliance', catLabel: '가전', name: '안마의자',
      desc: '스위트·라운지에 배치하는 프리미엄 안마의자입니다.',
      price: 50050, priceLabel: '월 50,050원~', mode: '렌탈',
      image: 'assets/img/mcr03s.png', photo: false, badge: '프리미엄',
      note: '60개월 방문관리 기준'
    },
    {
      id: 'lg500', cat: 'telecom', catLabel: '통신·인터넷', name: '객실 인터넷 500M',
      desc: '객실 유선·Wi-Fi와 프런트 회선을 함께 구성합니다.',
      price: 11000, priceLabel: '월 11,000원~', mode: '월 요금',
      image: 'assets/img/router.jpg', photo: true, badge: '통신 예시',
      note: '통신사·회선 조건 상담'
    },
    {
      id: 'lg1g', cat: 'telecom', catLabel: '통신·인터넷', name: '객실 인터넷 1G',
      desc: '다객실·고트래픽 숙소를 위한 1G 회선입니다.',
      price: 15000, priceLabel: '월 15,000원~', mode: '월 요금',
      image: 'assets/img/router.jpg', photo: true, badge: '통신 예시',
      note: '회선 수·설치 환경 상담'
    },
    {
      id: 'iptv', cat: 'telecom', catLabel: '통신·인터넷', name: '객실 IPTV',
      desc: '객실 TV 요금과 채널 구성을 함께 설계합니다.',
      price: 15400, priceLabel: '월 15,400원~', mode: '월 요금',
      image: 'assets/img/tv-lg.jpg', photo: true, badge: 'IPTV 예시',
      note: '객실 수 기준'
    },
    {
      id: 'skb1g', cat: 'telecom', catLabel: '통신·인터넷', name: 'SK브로드밴드 1G',
      desc: '숙박업 다회선 조건을 상담으로 확인합니다.',
      price: null, priceLabel: '상담 견적', mode: '상담',
      image: 'assets/img/router.jpg', photo: true, badge: 'SKB',
      note: '통신사 심사·설치 조건'
    },
    {
      id: 'kt1g', cat: 'telecom', catLabel: '통신·인터넷', name: 'KT 객실 인터넷 1G',
      desc: '객실·프런트 회선과 IPTV를 함께 상담합니다.',
      price: null, priceLabel: '상담 견적', mode: '상담',
      image: 'assets/img/router.jpg', photo: true, badge: 'KT',
      note: '통신사 심사·설치 조건'
    },
    {
      id: 'fire-ins', cat: 'insurance', catLabel: '보험', name: '화재·재산 보험',
      desc: '건물·시설·집기 리스크를 제휴 보험사와 비교합니다.',
      price: null, priceLabel: '보험 상담', mode: '중개 상담',
      image: null, icon: 'shield', badge: 'B2B RISK',
      note: '보장·인수 조건 상담 후 확정'
    },
    {
      id: 'liability-ins', cat: 'insurance', catLabel: '보험', name: '배상책임 보험',
      desc: '투숙객·시설 이용 중 발생할 수 있는 배상 리스크를 점검합니다.',
      price: null, priceLabel: '보험 상담', mode: '중개 상담',
      image: null, icon: 'shield', badge: 'B2B RISK',
      note: '숙박업 특약 상담'
    },
    {
      id: 'equipment-ins', cat: 'insurance', catLabel: '보험', name: '가전·설비 보장',
      desc: '렌탈 가전과 객실 설비의 운영 리스크를 함께 검토합니다.',
      price: null, priceLabel: '보험 상담', mode: '중개 상담',
      image: null, icon: 'shield', badge: 'B2B RISK',
      note: '제휴 보험사 비교'
    },
    {
      id: 'cleaning-room', cat: 'cleaning', catLabel: '청소', name: '객실 청소·소독',
      desc: '퇴실 객실의 청소·소독·비품 보충을 정기 또는 건별로 운영합니다.',
      price: null, priceLabel: '상담 견적', mode: '정기·건별',
      image: null, icon: 'spark', badge: '하우스키핑',
      note: '객실 수·운영 주기 상담'
    },
    {
      id: 'cleaning-common', cat: 'cleaning', catLabel: '청소', name: '공용부 청소',
      desc: '로비·복도·계단·공용 화장실의 정기 청소를 운영합니다.',
      price: null, priceLabel: '상담 견적', mode: '정기 계약',
      image: null, icon: 'building', badge: '공용부',
      note: '면적·동선 확인 후 견적'
    },
    {
      id: 'laundry-ops', cat: 'laundry', catLabel: '세탁', name: '린넨 세탁·재고관리',
      desc: '린넨 수거·세탁·재고 알림을 월 단위로 운영합니다.',
      price: 8900, priceLabel: '월 8,900원~', mode: '구독',
      image: 'assets/img/towel.jpg', photo: true, badge: '세탁',
      note: '객실 수·회수 주기 기준'
    },
    {
      id: 'laundry-room', cat: 'laundry', catLabel: '세탁', name: '공용 세탁실 운영',
      desc: '세탁기·건조기 설치와 수거·세탁 동선을 함께 설계합니다.',
      price: null, priceLabel: '상담 견적', mode: '설치·운영',
      image: 'assets/img/washer-lg.jpg', photo: false, badge: '공용',
      note: '공용 1곳 기준 · 설치 환경 상담'
    },
    {
      id: 'install-ops', cat: 'operating', catLabel: '운영 서비스', name: '설치·유지보수',
      desc: '가전 설치, 이전, 철거, A/S 접수를 한 창구에서 관리합니다.',
      price: null, priceLabel: '상담 견적', mode: '상담',
      image: null, icon: 'building', badge: '운영',
      note: '설치 환경 확인 후 견적'
    },
    {
      id: 'amenity-set', cat: 'amenity', catLabel: '소모품·어메니티', name: '객실 어메니티 세트',
      desc: '욕실·객실 소모품을 정기 구독 또는 구매로 공급합니다.',
      price: 1900, priceLabel: '월 1,900원~', mode: '구매·구독',
      image: 'assets/img/towel.jpg', photo: true, badge: '정기 공급',
      note: '객실 수·구성 상담'
    },
    {
      id: 'slippers', cat: 'amenity', catLabel: '소모품·어메니티', name: '객실 슬리퍼',
      desc: '객실 등급에 맞는 슬리퍼를 정기 공급합니다.',
      price: 900, priceLabel: '월 900원~', mode: '구매·구독',
      image: null, icon: 'spark', badge: '소모품',
      note: '최소 수량·포장 단위 상담'
    },
    {
      id: 'breakfast-ops', cat: 'fb', catLabel: '호텔토랑', name: '호텔토랑 조식 운영',
      desc: '조식 메뉴·운영·인력을 숙소 규모에 맞춰 제안합니다.',
      price: null, priceLabel: '운영 상담', mode: '위탁·상담',
      image: null, icon: 'cup', badge: '호텔토랑',
      note: '객실 수·운영 방식 상담'
    },
    {
      id: 'lounge-coffee', cat: 'fb', catLabel: '호텔토랑', name: '라운지 커피·티',
      desc: '로비·라운지 음료 운영과 소모품 공급을 함께 설계합니다.',
      price: 2500, priceLabel: '월 2,500원~', mode: '공급·운영',
      image: null, icon: 'cup', badge: '라운지',
      note: '이용객 수 기준 상담'
    }
  ];

  const packages = [
    {
      id: 'open', kicker: 'FOR NEW OPENINGS', title: '오픈 패키지', accent: 'lime',
      desc: '개업 전 필요한 침구·린넨, 매트리스, 가전, 통신, 보험을 한 번에 설계합니다.',
      items: ['침구·린넨', '매트리스', '가전', '통신·인터넷', '보험 상담'],
      cta: '오픈 패키지 설계', href: 'quote.html'
    },
    {
      id: 'operate', kicker: 'FOR OPERATING STAYS', title: '운영 패키지', accent: 'paper',
      desc: '운영 중 린넨 보충, 소모품, 기기 추가, 세탁 구독을 필요한 만큼 붙입니다.',
      items: ['린넨 리오더', '세탁 구독', '기기 추가', '통신·보험 점검'],
      cta: '운영 상품 보기', href: '#catalog'
    },
    {
      id: 'renew', kicker: 'FOR RENEWALS', title: '리뉴얼 패키지', accent: 'dark',
      desc: '노후 객실의 가전 교체와 침구·매트리스 리뉴얼을 교체 주기에 맞춰 제안합니다.',
      items: ['가전 교체', '매트리스 교체', '린넨 리뉴얼', '철거·설치'],
      cta: '리뉴얼 상담', href: '#contact'
    }
  ];

  window.PLATFORM_DATA = { categories: categories, products: products, packages: packages };
})();
