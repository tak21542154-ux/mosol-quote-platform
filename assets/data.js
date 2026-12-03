/* 모두의 솔루션 — 기준 데이터
 * 코웨이 단가: 더휴식 × 코웨이 통합 단가 품목 운영안 (2026.11)
 * 린넨·세탁·통신·F&B: 기획 예시 단가 (실계약 시 확정)
 */
(function () {
  const products = [
    /* TV — 기획 예시 단가 (실제 모델·단가는 렌탈사 상담에서 확정) */
    {
      id: 'TV65_SS', name: '삼성 65CU7000', cat: 'tv', catLabel: 'TV', brand: '삼성', size: 65,
      tier: '가성비', tag: '65인치 4K', image: null,
      desc: '10평형 객실 표준, 65인치 4K',
      spec: '65인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 25900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV65_LG', name: 'LG 65UR8300', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 65,
      tier: '프리미엄', tag: '65인치 4K', image: null,
      desc: '10평형 프리미엄, 65인치 4K',
      spec: '65인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 29900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV55_SS', name: '삼성 55CU7000', cat: 'tv', catLabel: 'TV', brand: '삼성', size: 55,
      tier: '가성비', tag: '55인치 4K', image: null,
      desc: '8평형 객실 표준, 55인치 4K',
      spec: '55인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 17900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV55_LG', name: 'LG 55UR8300', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 55,
      tier: '프리미엄', tag: '55인치 4K', image: null,
      desc: '8평형 프리미엄, 55인치 4K',
      spec: '55인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 21900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV50_SS', name: '삼성 50CU7000', cat: 'tv', catLabel: 'TV', brand: '삼성', size: 50,
      tier: '가성비', tag: '50인치 4K', image: null,
      desc: '5평형 객실 표준, 50인치 4K',
      spec: '50인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 13900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV50_LG', name: 'LG 50UR8300', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 50,
      tier: '프리미엄', tag: '50인치 4K', image: null,
      desc: '5평형 프리미엄, 50인치 4K',
      spec: '50인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 16900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV43_SS', name: '삼성 43CU7000', cat: 'tv', catLabel: 'TV', brand: '삼성', size: 43,
      tier: '가성비', tag: '43인치 4K', image: null,
      desc: '5평형 대안, 43인치 4K',
      spec: '43인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 11900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV43_LG', name: 'LG 43UR8300', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 43,
      tier: '프리미엄', tag: '43인치 4K', image: null,
      desc: '5평형 프리미엄, 43인치 4K',
      spec: '43인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 13900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV75_SS', name: '삼성 75CU7000', cat: 'tv', catLabel: 'TV', brand: '삼성', size: 75,
      tier: '가성비', tag: '75인치 4K', image: null,
      desc: '스위트·공용부, 75인치 4K',
      spec: '75인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 37900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV75_LG', name: 'LG 75UR8300', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 75,
      tier: '프리미엄', tag: '75인치 4K', image: null,
      desc: '스위트·공용부 프리미엄, 75인치 4K',
      spec: '75인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 41900 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'P2200N', name: 'P-2200N', cat: 'purifier', catLabel: '정수기',
      tier: '스탠다드', tag: '무전원 직수', image: 'assets/img/p2200n.png',
      desc: '전원 없이 수압으로 추출하는 초소형 정수기',
      spec: '110 × 305 × 228 mm · 2.3 kg',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 6600 },
        { key: 'self36', label: '자가 36개월', care: '자가', months: 36, price: 4400 }
      ],
      source: 'coway'
    },
    {
      id: 'CP7211N', name: 'CP-7211N', cat: 'purifier', catLabel: '정수기',
      tier: '럭셔리', tag: '아이콘 2 냉정', image: 'assets/img/cp7211n.png',
      desc: '호텔 납품 1위 아이콘 2, 냉·정 직수',
      spec: '180 × 340 × 385 mm · 6.6 kg',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 16830 },
        { key: 'visit60', label: '방문 60개월', care: '방문', months: 60, price: 13750 },
        { key: 'self36', label: '자가 36개월', care: '자가', months: 36, price: 13200 },
        { key: 'self60', label: '자가 60개월', care: '자가', months: 60, price: 10450 }
      ],
      source: 'coway'
    },
    {
      id: 'CHP7211N', name: 'CHP-7211N', cat: 'purifier', catLabel: '정수기',
      tier: '럭셔리', tag: '아이콘 2 냉온정', image: 'assets/img/cp7211n.png',
      desc: '자동 UV 살균과 순간가열 온수까지',
      spec: '180 × 340 × 385 mm · 6.6 kg',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 19690 },
        { key: 'visit60', label: '방문 60개월', care: '방문', months: 60, price: 15510 },
        { key: 'self36', label: '자가 36개월', care: '자가', months: 36, price: 16060 },
        { key: 'self60', label: '자가 60개월', care: '자가', months: 60, price: 12210 }
      ],
      source: 'coway'
    },
    {
      id: 'CHP7211NH', name: 'CHP-7211N 호텔향', cat: 'purifier', catLabel: '정수기',
      tier: '맞춤형', tag: '호텔 에디션', image: 'assets/img/chp7211n-hotel.png',
      desc: '국·영문 패널과 트러플 실버, 100객실 이상 호텔용',
      spec: '180 × 340 × 385 mm · 6.6 kg',
      options: [
        { key: 'self60', label: '자가 60개월', care: '자가', months: 60, price: 9900 }
      ],
      source: 'coway'
    },
    {
      id: 'CHPI7400N', name: 'CHPI-7400N', cat: 'purifier', catLabel: '정수기',
      tier: '프리미엄', tag: '얼음 정수기', image: 'assets/img/chpi7400n.png',
      desc: '냉·온·정에 얼음까지, VIP 객실·라운지용',
      spec: '240 × 473 × 465 mm · 16.1 kg',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 31020 }
      ],
      source: 'coway'
    },
    {
      id: 'CHP3140N', name: 'CHP-3140N', cat: 'purifier', catLabel: '정수기',
      tier: '프리미엄', tag: '언더싱크', image: 'assets/img/chp3140n.png',
      desc: '하부장 싱크에 숨기는 빌트인 정수기',
      spec: '본체 164 × 410 × 430 mm',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 27280 }
      ],
      source: 'coway'
    },
    {
      id: 'CHPI5830L', name: 'CHPI-5830L', cat: 'purifier', catLabel: '정수기',
      tier: '프리미엄', tag: '대형 얼음 5.2kg', image: 'assets/img/chpi5830l.png',
      desc: '로비·조식당의 제빙기를 대신하는 얼음 스탠드',
      spec: '395 × 606 × 1,390 mm',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 42970 }
      ],
      source: 'coway'
    },
    {
      id: 'AP1023F', name: 'AP-1023F', cat: 'air', catLabel: '공기청정기',
      tier: '스탠다드', tag: '10평형', image: 'assets/img/ap1023f.png',
      desc: '일반 객실 기본 공기청정기, 슬림 전면 흡입',
      spec: '적용 33㎡ (10평형)',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 9900 }
      ],
      source: 'coway'
    },
    {
      id: 'AP2023K', name: 'AP-2023K', cat: 'air', catLabel: '공기청정기',
      tier: '프리미엄', tag: '20평형', image: 'assets/img/ap2023k.png',
      desc: 'VIP 객실·라운지용 360° 순환 청정',
      spec: '적용 67㎡ (20평형)',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 18480 }
      ],
      source: 'coway'
    },
    {
      id: 'BA52A', name: 'BA52-A', cat: 'bidet', catLabel: '비데',
      tier: '스탠다드', tag: '국문 패널', image: 'assets/img/ba52.png',
      desc: '일반 객실용 프라임 비데',
      spec: '기본 / Air+ 수류 · 하이브리드 탱크',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 8360 }
      ],
      source: 'coway'
    },
    {
      id: 'BA52B', name: 'BA52-B', cat: 'bidet', catLabel: '비데',
      tier: '맞춤형', tag: '국·영문 패널', image: 'assets/img/ba52.png',
      desc: '외국인 투숙객을 위한 국·영문 사이드 패널',
      spec: '기본 / Air+ 수류 · 하이브리드 탱크',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 8360 }
      ],
      source: 'coway'
    },
    {
      id: 'MCB03', name: 'MC-B03', cat: 'massage', catLabel: '안마의자',
      tier: '프리미엄', tag: '마인 2.0', image: 'assets/img/mcb03.png',
      desc: '프리미엄 객실·공용 공간용 컴팩트 안마의자',
      spec: '1,150 × 725 mm · 54 kg',
      options: [
        { key: 'visit60', label: '60개월 방문관리', care: '방문', months: 60, price: 43340 }
      ],
      source: 'coway'
    },
    {
      id: 'MCR03S', name: 'MC-R03S', cat: 'massage', catLabel: '안마의자',
      tier: '프리미엄', tag: '트리플체어2 슬림', image: 'assets/img/mcr03s.png',
      desc: '워크·안마·리클라이너를 한 대로',
      spec: '860 × 680 × 1,115 mm · 64 kg',
      options: [
        { key: 'visit60', label: '60개월 방문관리', care: '방문', months: 60, price: 50050 }
      ],
      source: 'coway'
    },
    /* 추가 선택지 — 단가 미확정 모델은 price: null = 상담 견적 */
    {
      id: 'TV65_QNED', name: 'LG 65QNED80', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 65,
      tier: '프리미엄', tag: '65인치 QNED', image: null,
      desc: '10평형 프리미엄, 65인치 QNED',
      spec: '65인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'TV55_QNED', name: 'LG 55QNED80', cat: 'tv', catLabel: 'TV', brand: 'LG', size: 55,
      tier: '프리미엄', tag: '55인치 QNED', image: null,
      desc: '8평형 프리미엄, 55인치 QNED',
      spec: '55인치 · 4K · 36개월',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'AP0821F', name: '코웨이 8평형', cat: 'air', catLabel: '공기청정기',
      tier: '스탠다드', tag: '8평형', image: 'assets/img/ap1023f.png',
      desc: '8평형 객실에 맞춘 슬림 공기청정기',
      spec: '적용 26㎡ (8평형)',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 8800 }],
      source: 'plan'
    },
    {
      id: 'AP0521F', name: '코웨이 5평형', cat: 'air', catLabel: '공기청정기',
      tier: '컴팩트', tag: '5평형', image: 'assets/img/ap1023f.png',
      desc: '5평형 객실용 소형 공기청정기',
      spec: '적용 16㎡ (5평형)',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: 7700 }],
      source: 'plan'
    },
    {
      id: 'AP3021K', name: 'AP-3021K', cat: 'air', catLabel: '공기청정기',
      tier: '프리미엄', tag: '30평형', image: 'assets/img/ap2023k.png',
      desc: '공용 라운지·대형 객실용 30평형 청정',
      spec: '적용 99㎡ (30평형)',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'LG360', name: 'LG 퓨리케어 360', cat: 'air', catLabel: '공기청정기',
      tier: '프리미엄', tag: '20평형', image: null,
      desc: '360° 순환과 인공지능 청정',
      spec: '적용 66㎡ (20평형)',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'CHP06AL', name: 'CHP-06AL', cat: 'purifier', catLabel: '정수기',
      tier: '컴팩트', tag: '5L 냉정', image: 'assets/img/cp7211n.png',
      desc: '5L급 슬림 냉정수기, 객실·공용 라운지',
      spec: '5L · 냉정 · 36개월',
      options: [
        { key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: null },
        { key: 'self36', label: '자가 36개월', care: '자가', months: 36, price: null }
      ],
      source: 'plan'
    },
    {
      id: 'BA13A', name: 'BA-13A', cat: 'bidet', catLabel: '비데',
      tier: '스탠다드', tag: '호텔형', image: 'assets/img/ba52.png',
      desc: '객실용 슬림 비데, 방문 관리',
      spec: '기본 수류 · 하이브리드 탱크',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'SKM_PURI', name: 'SK매직 올클린 정수기', cat: 'purifier', catLabel: '정수기',
      tier: '프리미엄', tag: '냉온정', image: 'assets/img/cp7211n.png',
      desc: 'SK매직 대리점 조건으로 비교하는 냉온정 정수기',
      spec: '냉·온·정 · 방문 관리',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'SKM_AIR', name: 'SK매직 올클린 공기청정기', cat: 'air', catLabel: '공기청정기',
      tier: '프리미엄', tag: '20평형', image: 'assets/img/ap2023k.png',
      desc: '필터 교체와 방문 관리를 포함한 공기청정기',
      spec: '적용 66㎡ (20평형)',
      options: [{ key: 'visit36', label: '방문 36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'LG_AIR', name: 'LG 퓨리케어 오브제', cat: 'air', catLabel: '공기청정기',
      tier: '프리미엄', tag: '20평형', image: null,
      desc: '오브제 컬렉션, 인테리어형 공기청정기',
      spec: '적용 66㎡ (20평형)',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'KT_AIR', name: 'KT 공기청정기', cat: 'air', catLabel: '공기청정기',
      tier: '스탠다드', tag: '20평형', image: null,
      desc: 'KT 대리점 상담형 공기청정기',
      spec: '적용 66㎡ (20평형)',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'LIGHT_MOOD', name: '객실 무드조명', cat: 'lighting', catLabel: '조명',
      tier: '스탠다드', tag: '객실 기본', image: null,
      desc: '침대·거울 주변 무드조명과 간접등',
      spec: '객실 1실 기준 · 설치·유지',
      options: [{ key: 'visit36', label: '설치·유지 36개월', care: '방문', months: 36, price: 4900 }],
      source: 'plan'
    },
    {
      id: 'LIGHT_INDIRECT', name: '간접조명 패키지', cat: 'lighting', catLabel: '조명',
      tier: '프리미엄', tag: '천장·벽면', image: null,
      desc: '천장·벽면 간접조명과 디밍 제어',
      spec: '객실 1실 기준 · 디밍 포함',
      options: [{ key: 'visit36', label: '설치·유지 36개월', care: '방문', months: 36, price: 8900 }],
      source: 'plan'
    },
    {
      id: 'SPK_HOTEL', name: '호텔 블루투스 스피커', cat: 'speaker', catLabel: '스피커',
      tier: '스탠다드', tag: '객실용', image: null,
      desc: '객실 테이블·침대 옆 블루투스 스피커',
      spec: '객실 1실 기준 · 무선',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 2900 }],
      source: 'plan'
    },
    {
      id: 'SPK_PREMIUM', name: 'B&O Beosound A1', cat: 'speaker', catLabel: '스피커',
      tier: '프리미엄', tag: '스위트·라운지', image: null,
      desc: '프리미엄 객실·라운지용 포터블 스피커',
      spec: '객실 1실 기준 · 프리미엄',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 5900 }],
      source: 'plan'
    },
    {
      id: 'AC_SYSTEM', name: '객실 시스템 에어컨', cat: 'aircon', catLabel: '에어컨',
      tier: '스탠다드', tag: '객실·공용', image: 'assets/img/ac-ceiling.jpg',
      desc: '객실·공용 공간 천장형 시스템 에어컨',
      spec: '설치 환경 확인 · 유지관리 포함',
      options: [{ key: 'visit36', label: '설치·유지 36개월', care: '방문', months: 36, price: 35000 }],
      source: 'plan'
    },
    {
      id: 'AC_STAND', name: '스탠드 에어컨', cat: 'aircon', catLabel: '에어컨',
      tier: '프리미엄', tag: '공용·대형', image: 'assets/img/ac-stand.jpg',
      desc: '로비·조식당 등 공용 공간용 스탠드 에어컨',
      spec: '공용 면적·전원 조건 확인',
      options: [{ key: 'visit36', label: '설치·유지 36개월', care: '방문', months: 36, price: 55000 }],
      source: 'plan'
    },
    {
      id: 'AC_LG', name: 'LG 휘센 객실 에어컨', cat: 'aircon', catLabel: '에어컨',
      tier: '프리미엄', tag: '객실', image: 'assets/img/ac-lg-wall.jpg',
      desc: 'LG 휘센 객실용 에어컨, 상담 견적',
      spec: '객실 면적·배관 조건 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 39000 }],
      source: 'plan'
    },
    /* 중소 브랜드 · 0원 특별할인 */
    {
      id: 'TV55_ASTRA', name: '아스트라 55형 호텔 TV', cat: 'tv', catLabel: 'TV', brand: '아스트라', size: 55,
      tier: '특별할인', tag: '0원 특별할인', promo: true, image: null,
      desc: '중소 브랜드 호텔 TV, 0원 특별할인 조건',
      spec: '55인치 · 4K · 조건 확인',
      options: [{ key: 'visit36', label: '36개월 · 0원', care: '방문', months: 36, price: 0 }],
      source: 'plan', cardEligible: true
    },
    {
      id: 'PROMO_PURI', name: '0원 특별할인 정수기', cat: 'purifier', catLabel: '정수기',
      tier: '특별할인', tag: '0원 렌탈', promo: true, image: 'assets/img/p2200n.png',
      desc: '재고·설치 조건에 따라 0원 렌탈로 진행하는 특별 모델',
      spec: '조건 확인 · 방문 관리',
      options: [{ key: 'visit36', label: '36개월 · 0원', care: '방문', months: 36, price: 0 }],
      source: 'plan'
    },
    {
      id: 'PROMO_AIR', name: '0원 특별할인 공기청정기', cat: 'air', catLabel: '공기청정기',
      tier: '특별할인', tag: '0원 렌탈', promo: true, image: 'assets/img/ap1023f.png',
      desc: '0원 특별할인 조건의 객실 공기청정기',
      spec: '10평형 · 조건 확인',
      options: [{ key: 'visit36', label: '36개월 · 0원', care: '방문', months: 36, price: 0 }],
      source: 'plan'
    },
    {
      id: 'PROMO_BIDET', name: '0원 특별할인 비데', cat: 'bidet', catLabel: '비데',
      tier: '특별할인', tag: '0원 렌탈', promo: true, image: 'assets/img/ba52.png',
      desc: '0원 특별할인 조건의 객실 비데',
      spec: '조건 확인 · 방문 관리',
      options: [{ key: 'visit36', label: '36개월 · 0원', care: '방문', months: 36, price: 0 }],
      source: 'plan'
    },
    {
      id: 'AIR_ASTRA', name: '아스트라 공기청정기', cat: 'air', catLabel: '공기청정기',
      tier: '중소브랜드', tag: '10평형', image: null,
      desc: '아스트라 중소 브랜드 객실 공기청정기',
      spec: '적용 33㎡ (10평형)',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    {
      id: 'PURI_ASTRA', name: '아스트라 정수기', cat: 'purifier', catLabel: '정수기',
      tier: '중소브랜드', tag: '냉정', image: null,
      desc: '아스트라 중소 브랜드 정수기',
      spec: '냉정 · 방문 관리',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: null }],
      source: 'plan'
    },
    /* 숙박업 운영 카테고리 — 가전나우 벤치마크, 기획 예시 단가 */
    {
      id: 'MINIBAR45', name: '삼성 미니바 45L', cat: 'refrigerator', catLabel: '냉장고·미니바',
      tier: '스탠다드', tag: '객실 미니바', image: null,
      desc: '객실용 45L 미니바 냉장고',
      spec: '45L · 객실 1실 기준',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 12900 }],
      source: 'plan'
    },
    {
      id: 'REF180', name: 'LG 1도어 냉장고 180L', cat: 'refrigerator', catLabel: '냉장고·미니바',
      tier: '스탠다드', tag: '객실·공용', image: null,
      desc: '객실·공용 팬트리용 1도어 냉장고',
      spec: '180L · 설치 환경 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 19900 }],
      source: 'plan'
    },
    {
      id: 'REF870', name: '삼성 양문형 냉장고 870L', cat: 'refrigerator', catLabel: '냉장고·미니바',
      tier: '프리미엄', tag: '공용·조식당', image: null,
      desc: '조식당·공용 주방용 대형 냉장고',
      spec: '870L · 공용 1곳 기준',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 49000 }],
      source: 'plan'
    },
    {
      id: 'WASH15', name: 'LG 드럼세탁기 15kg', cat: 'laundry', catLabel: '세탁기·건조기',
      tier: '프리미엄', tag: '공용 세탁', image: 'assets/img/washer-lg.jpg',
      desc: '공용 세탁실용 대용량 드럼세탁기',
      spec: '15kg · 공용 1곳 기준',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 39000 }],
      source: 'plan'
    },
    {
      id: 'DRY10', name: '삼성 건조기 10kg', cat: 'laundry', catLabel: '세탁기·건조기',
      tier: '프리미엄', tag: '공용 세탁', image: 'assets/img/dryer-samsung.png',
      desc: '공용 세탁실용 10kg 건조기',
      spec: '10kg · 공용 1곳 기준',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 35000 }],
      source: 'plan'
    },
    {
      id: 'STYLER_LG', name: 'LG 스타일러', cat: 'styler', catLabel: '의류관리기',
      tier: '프리미엄', tag: '객실·스위트', image: null,
      desc: '객실·스위트용 의류관리기',
      spec: '객실 1실 기준 · 설치 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 29000 }],
      source: 'plan'
    },
    {
      id: 'AIRDRESS', name: '삼성 에어드레서', cat: 'styler', catLabel: '의류관리기',
      tier: '프리미엄', tag: '스위트·공용', image: null,
      desc: '스위트·공용 라운지용 의류관리기',
      spec: '1대 기준 · 설치 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 32000 }],
      source: 'plan'
    },
    {
      id: 'ROBOT_CLEAN', name: '로봇청소기', cat: 'cleaner', catLabel: '청소기',
      tier: '프리미엄', tag: '공용 청소', image: null,
      desc: '로비·복도 자동 청소용 로봇청소기',
      spec: '공용 1곳 기준 · 충전 도크',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 19000 }],
      source: 'plan'
    },
    {
      id: 'CORDLESS_CLEAN', name: '무선청소기', cat: 'cleaner', catLabel: '청소기',
      tier: '스탠다드', tag: '객실·공용', image: null,
      desc: '객실·공용 청소용 무선청소기',
      spec: '1대 기준 · 배터리 포함',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 9900 }],
      source: 'plan'
    },
    {
      id: 'DEHUMIDIFIER', name: '제습기 16L', cat: 'climate', catLabel: '제습·가습',
      tier: '스탠다드', tag: '객실·공용', image: null,
      desc: '장마철 객실·공용 제습기',
      spec: '16L · 배수 조건 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 14000 }],
      source: 'plan'
    },
    {
      id: 'HUMIDIFIER', name: '가습기', cat: 'climate', catLabel: '제습·가습',
      tier: '스탠다드', tag: '객실', image: null,
      desc: '건조한 계절 객실용 가습기',
      spec: '객실 1실 기준 · 물통 포함',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 7900 }],
      source: 'plan'
    },
    {
      id: 'MICROWAVE', name: '전자레인지', cat: 'kitchen', catLabel: '주방가전',
      tier: '스탠다드', tag: '객실·공용', image: null,
      desc: '객실·공용 주방용 전자레인지',
      spec: '1대 기준 · 전원 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 9900 }],
      source: 'plan'
    },
    {
      id: 'COFFEE_MACHINE', name: '커피머신', cat: 'kitchen', catLabel: '주방가전',
      tier: '프리미엄', tag: '조식·라운지', image: null,
      desc: '조식당·라운지용 커피머신',
      spec: '1대 기준 · 급수 조건 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 15000 }],
      source: 'plan'
    },
    {
      id: 'DISHWASHER', name: '식기세척기', cat: 'kitchen', catLabel: '주방가전',
      tier: '프리미엄', tag: '조식당', image: null,
      desc: '조식당·공용 주방용 식기세척기',
      spec: '1대 기준 · 설치 환경 확인',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 29000 }],
      source: 'plan'
    },
    {
      id: 'SOUNDBAR', name: '사운드바', cat: 'speaker', catLabel: '스피커',
      tier: '프리미엄', tag: 'TV·스위트', image: null,
      desc: 'TV·스위트 객실용 사운드바',
      spec: '1대 기준 · TV 연결',
      options: [{ key: 'visit36', label: '36개월', care: '방문', months: 36, price: 12000 }],
      source: 'plan'
    }
  ];

  const services = [
    {
      id: 'linen', cat: 'linen', name: '호텔식 린넨', ico: 'i-bed',
      desc: '시트·타월·베개커버 정기 교체',
      prices: { 5: 9900, 8: 11900, 10: 13900, 15: 17900 }, source: 'plan', cardEligible: false
    },
    {
      id: 'care', cat: 'care', name: '세탁·재고관리', ico: 'i-wash',
      desc: '수거·세탁·재고 알림까지 구독',
      prices: { 5: 6900, 8: 7900, 10: 8900, 15: 10900 }, source: 'plan', cardEligible: false
    },
    {
      id: 'network', cat: 'network', name: 'LG U+ 인터넷', ico: 'i-tv',
      desc: '객실 Wi-Fi·프런트 회선',
      prices: { 5: 11000, 8: 11000, 10: 11000, 15: 13000 }, source: 'plan'
    },
    {
      id: 'fnb', cat: 'fnb', name: '호텔토랑 조식', ico: 'i-cup',
      desc: '조식 메뉴·운영·인력',
      prices: { 5: 7000, 8: 8000, 10: 9000, 15: 11000 }, source: 'plan', cardEligible: false
    }
  ];

  /* 통신 3사 — LG U+는 기획 예시 단가, SK/KT는 상담 견적 */
  const carriers = [
    {
      id: 'lg', name: 'LG U+', note: '기획 예시 단가',
      support: '30회선 이상 회선당 25만원 지원 · 1년 내 해지 시 반환',
      plans: [
        { id: 'lg500', name: '객실 인터넷 500MB', desc: '유선 + 객실 Wi-Fi', price: 11000, cardEligible: true },
        { id: 'lg1g', name: '객실 인터넷 1G', desc: '유선 1G + 객실 Wi-Fi', price: 15000, cardEligible: true }
      ],
      addons: [
        { id: 'wifi7', name: 'Wi-Fi 7 공유기', desc: '객실당 공유기', price: 7700, cardEligible: true },
        { id: 'iptv', name: 'IPTV 실속형', desc: '객실 TV 요금', price: 15400, cardEligible: true },
        { id: 'uhd3', name: 'UHD3 셋톱', desc: '객실당 셋톱', price: 2000, cardEligible: true },
        { id: 'adult', name: '성인방송', desc: '3년 약정 시 무료', price: 0, cardEligible: false },
        { id: 'l2', name: 'L2 스위치 임대', desc: '21객실당 1대 · 상담', price: null, cardEligible: true },
        { id: 'static', name: '고정 IP', desc: '프런트·업무용 회선', price: null, cardEligible: true }
      ]
    },
    {
      id: 'sk', name: 'SK브로드밴드', note: '상담 견적',
      support: '회선·약정 조건에 따라 지원금 상담',
      plans: [
        { id: 'sk500', name: '객실 인터넷 500MB', desc: '유선 + Wi-Fi', price: null, cardEligible: true },
        { id: 'sk1g', name: '객실 인터넷 1G', desc: '유선 1G + Wi-Fi', price: null, cardEligible: true }
      ],
      addons: [
        { id: 'wifi6', name: 'Wi-Fi 6 공유기', desc: '객실당 공유기', price: null, cardEligible: true },
        { id: 'iptv', name: 'IPTV', desc: '객실 TV 요금', price: null, cardEligible: true },
        { id: 'static', name: '고정 IP', desc: '프런트·업무용 회선', price: null, cardEligible: true },
        { id: 'phone', name: '대표전화', desc: '프런트 대표번호', price: null, cardEligible: true },
        { id: 'adult', name: '성인방송', desc: '약정 조건 상담', price: 0, cardEligible: false },
        { id: 'l2', name: 'L2 스위치 임대', desc: '회선 구성 상담', price: null, cardEligible: true }
      ]
    },
    {
      id: 'kt', name: 'KT', note: '상담 견적',
      support: '회선·약정 조건에 따라 지원금 상담',
      plans: [
        { id: 'kt500', name: '객실 인터넷 500MB', desc: '유선 + Wi-Fi', price: null, cardEligible: true },
        { id: 'kt1g', name: '객실 인터넷 1G', desc: '유선 1G + Wi-Fi', price: null, cardEligible: true }
      ],
      addons: [
        { id: 'wifi6', name: 'Wi-Fi 6 공유기', desc: '객실당 공유기', price: null, cardEligible: true },
        { id: 'iptv', name: 'IPTV', desc: '객실 TV 요금', price: null, cardEligible: true },
        { id: 'phone', name: '대표전화', desc: '프런트 대표번호', price: null, cardEligible: true },
        { id: 'static', name: '고정 IP', desc: '프런트·업무용 회선', price: null, cardEligible: true },
        { id: 'adult', name: '성인방송', desc: '약정 조건 상담', price: 0, cardEligible: false },
        { id: 'l2', name: 'L2 스위치 임대', desc: '회선 구성 상담', price: null, cardEligible: true }
      ]
    }
  ];

  /* 공용시설 템플릿 — 객실과 분리해서 집계 */
  const commonTemplates = [
    {
      id: 'lobby', label: '로비', pyeong: 20, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHP7211N', opt: 'visit36' },
          air: { id: 'AP2023K', opt: 'visit36' },
          bidet: null,
          massage: null
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: { id: 'TV75_SS', opt: 'visit36' }
    },
    {
      id: 'dining', label: '조식당', pyeong: 30, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHPI5830L', opt: 'visit36' },
          air: { id: 'AP3021K', opt: 'visit36' },
          bidet: null,
          massage: null
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: { id: 'TV75_SS', opt: 'visit36' }
    },
    {
      id: 'front', label: '안내데스크', pyeong: 10, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'P2200N', opt: 'visit36' },
          air: { id: 'AP1023F', opt: 'visit36' },
          bidet: null,
          massage: null
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: { id: 'TV43_SS', opt: 'visit36' }
    },
    {
      id: 'laundry', label: '세탁실', pyeong: 5, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'P2200N', opt: 'visit36' },
          air: { id: 'AP1023F', opt: 'visit36' },
          bidet: null,
          massage: null
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: null
    },
    {
      id: 'lounge', label: '라운지', pyeong: 20, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHPI7400N', opt: 'visit36' },
          air: { id: 'AP2023K', opt: 'visit36' },
          bidet: null,
          massage: { id: 'MCB03', opt: 'visit60' }
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: { id: 'TV75_SS', opt: 'visit36' }
    },
    {
      id: 'community', label: '커뮤니티 시설', pyeong: 30, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHP7211N', opt: 'visit36' },
          air: { id: 'AP2023K', opt: 'visit36' },
          bidet: null,
          massage: { id: 'MCB03', opt: 'visit60' },
          lighting: { id: 'LIGHT_MOOD', opt: 'visit36' },
          speaker: { id: 'SPK_HOTEL', opt: 'visit36' },
          aircon: { id: 'AC_STAND', opt: 'visit36' },
          refrigerator: { id: 'MINIBAR45', opt: 'visit36' },
          kitchen: { id: 'COFFEE_MACHINE', opt: 'visit36' }
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: { id: 'TV75_SS', opt: 'visit36' }
    },
    {
      id: 'kiosk', label: '키오스크', pyeong: 5, grade: '공용', count: 0,
      config: {
        rental: { purifier: null, air: null, bidet: null, massage: null },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: ['kiosk']
      },
      tv: null
    },
    { id: 'gym', label: '헬스시설', pyeong: 30, grade: '공용', count: 0 },
    { id: 'sauna', label: '사우나', pyeong: 20, grade: '공용', count: 0 },
    { id: 'pool', label: '수영장', pyeong: 40, grade: '공용', count: 0 },
    {
      id: 'spa', label: '스파', pyeong: 20, grade: '공용', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHPI7400N', opt: 'visit36' },
          air: { id: 'AP2023K', opt: 'visit36' },
          bidet: null,
          massage: null,
          lighting: { id: 'LIGHT_INDIRECT', opt: 'visit36' },
          speaker: null,
          aircon: { id: 'AC_STAND', opt: 'visit36' },
          refrigerator: { id: 'MINIBAR45', opt: 'visit36' },
          laundry: { id: 'WASH15', opt: 'visit36' },
          styler: null,
          cleaner: { id: 'CORDLESS_CLEAN', opt: 'visit36' },
          climate: { id: 'DEHUMIDIFIER', opt: 'visit36' },
          kitchen: null
        },
        services: { linen: false, care: false, network: false, fnb: false },
        extras: []
      },
      tv: null
    },
    { id: 'meeting', label: '회의실', pyeong: 20, grade: '공용', count: 0 },
    { id: 'business', label: '비즈니스센터', pyeong: 10, grade: '공용', count: 0 },
    { id: 'event', label: '연회장', pyeong: 50, grade: '공용', count: 0 },
    { id: 'cafe', label: '카페·바', pyeong: 20, grade: '공용', count: 0 },
    { id: 'restroom', label: '공용 화장실', pyeong: 10, grade: '공용', count: 0 },
    { id: 'storage', label: '창고', pyeong: 10, grade: '공용', count: 0 },
    { id: 'staff', label: '직원실', pyeong: 10, grade: '공용', count: 0 },
    { id: 'parking', label: '주차장', pyeong: 50, grade: '공용', count: 0 },
    { id: 'rooftop', label: '루프탑', pyeong: 30, grade: '공용', count: 0 }
  ];

  const rooms = [
    {
      id: 'r10', kind: 'room', label: '10평형', pyeong: 10, grade: '디럭스', count: 10,
      config: {
        rental: {
          purifier: { id: 'CHP7211N', opt: 'visit36' },
          air: { id: 'AP1023F', opt: 'visit36' },
          bidet: { id: 'BA52A', opt: 'visit36' },
          massage: null
        },
        services: { linen: true, care: true, network: true, fnb: false },
        network: { carrier: 'lg', plan: 'lg500', addons: [] },
        extras: []
      }
    },
    {
      id: 'r8', kind: 'room', label: '8평형', pyeong: 8, grade: '스탠다드', count: 10,
      config: {
        rental: {
          purifier: { id: 'CP7211N', opt: 'visit36' },
          air: { id: 'AP0821F', opt: 'visit36' },
          bidet: { id: 'BA52A', opt: 'visit36' },
          massage: null
        },
        services: { linen: true, care: true, network: true, fnb: false },
        network: { carrier: 'lg', plan: 'lg500', addons: [] },
        extras: []
      }
    },
    {
      id: 'r5', kind: 'room', label: '5평형', pyeong: 5, grade: '컴팩트', count: 10,
      config: {
        rental: {
          purifier: { id: 'P2200N', opt: 'visit36' },
          air: { id: 'AP0521F', opt: 'visit36' },
          bidet: { id: 'BA52A', opt: 'visit36' },
          massage: null
        },
        services: { linen: true, care: true, network: true, fnb: false },
        network: { carrier: 'lg', plan: 'lg500', addons: [] },
        extras: []
      }
    },
    {
      id: 'rs', kind: 'room', fixed: true, label: '스위트', pyeong: 15, grade: '프리미엄', count: 0,
      config: {
        rental: {
          purifier: { id: 'CHPI7400N', opt: 'visit36' },
          air: { id: 'AP2023K', opt: 'visit36' },
          bidet: { id: 'BA52B', opt: 'visit36' },
          massage: null
        },
        services: { linen: true, care: true, network: true, fnb: false },
        network: { carrier: 'lg', plan: 'lg500', addons: [] },
        extras: []
      }
    }
  ];

  const tvDefault = { r10: 'TV65_SS', r8: 'TV55_SS', r5: 'TV50_SS', rs: 'TV75_SS' };
  rooms.forEach(function (room) {
    room.config.tv = { id: tvDefault[room.id], opt: 'visit36' };
  });

  const categoryMeta = {
    rental: { name: '렌탈', desc: '정수기·공기청정기·비데·안마의자·조명·스피커', ico: 'i-air', from: 4400 },
    tv: { name: 'TV', desc: '평수별 43~75인치', ico: 'i-tv', from: 11900 },
    linen: { name: '린넨', desc: '시트·타월·베개커버 공급', ico: 'i-bed', from: 9900 },
    network: { name: '통신·인터넷', desc: 'LG U+ 객실 Wi-Fi·회선', ico: 'i-tv', from: 11000 },
    care: { name: '세탁·재고', desc: '수거·세탁·재고관리 구독', ico: 'i-wash', from: 6900 },
    fnb: { name: '호텔토랑', desc: '호텔토랑 조식 운영', ico: 'i-cup', from: 7000 },
    aircon: { name: '에어컨', desc: '객실·공용 시스템/스탠드', ico: 'i-air', from: null },
    lighting: { name: '조명', desc: '무드등·간접조명', ico: 'i-air', from: null },
    speaker: { name: '스피커', desc: '객실용·프리미엄·사운드바', ico: 'i-tv', from: null },
    refrigerator: { name: '냉장고·미니바', desc: '객실 미니바·공용 주방', ico: 'i-air', from: null },
    laundry: { name: '세탁기·건조기', desc: '공용 세탁실', ico: 'i-wash', from: null },
    styler: { name: '의류관리기', desc: '스타일러·에어드레서', ico: 'i-air', from: null },
    cleaner: { name: '청소기', desc: '로봇·무선 청소기', ico: 'i-air', from: null },
    climate: { name: '제습·가습', desc: '계절 가전', ico: 'i-air', from: null },
    kitchen: { name: '주방가전', desc: '전자레인지·커피머신·식기세척기', ico: 'i-cup', from: null },
    etc: { name: '기타', desc: '에어드레서·키오스크·도어락', ico: 'i-key', from: null }
  };

  const partners = [
    {
      name: '코웨이', role: '제품·특별 단가', status: '단가 적용', tone: 'on',
      desc: '정수기·공기청정기·비데·안마의자 11개 품목. 방문·자가관리, 36·60개월.'
    },
    {
      name: '렌탈 파트너 3사', role: '렌탈 총판', status: '협의 중', tone: 'wait',
      desc: '더비즈케어 · 미래비즈원 · 티앤씨렌탈. B2B 렌탈 유통과 설치 운영 조건을 비교합니다.'
    },
    {
      name: 'LG U+', role: '통신', status: '협의 중', tone: 'wait',
      desc: '기업 대리점 축으로 객실 인터넷·다회선 조건을 확인합니다.'
    },
    {
      name: '아정당', role: 'BM 벤치마크', status: '참고', tone: 'ref',
      desc: '코드점·모두의 할인·상담 흐름을 벤치마크해 견적 경험을 설계했습니다.'
    }
  ];

  const moving = [
    { type: '데스크·스탠드 정수기', move: 30000, disassemble: 20000, relocate: 30000, remove: 40000 },
    { type: '비데·공기청정기', move: 30000, disassemble: 20000, relocate: 30000, remove: 30000 },
    { type: '안마의자', move: 35000, disassemble: 35000, relocate: 35000, remove: 70000 }
  ];

  window.SOLUTION_DATA = {
    meta: {
      brand: '모두의 솔루션',
      company: 'HSO',
      email: 'help@hsoperation.com',
      phone: '02-554-3981',
      asPhone: '02-2163-4343',
      cardRate: 0.07,
      updated: '2026.11'
    },
    products,
    services,
    rooms,
    carriers,
    commonTemplates,
    categoryMeta,
    partners,
    moving,
    extras: [
      { id: 'common-air', name: '공용 공기청정기', note: '면적·층고 확인', price: null },
      { id: 'common-purifier', name: '공용 정수기', note: '급수·배수 조건 확인', price: null },
      { id: 'common-massage', name: '공용 안마의자', note: '전원·동선 확인', price: null }
    ],
    tvRecommend: {
      5: { size: 50, primary: 'TV50_SS', premium: 'TV50_LG', alt: 'TV43_SS' },
      8: { size: 55, primary: 'TV55_SS', premium: 'TV55_LG', alt: 'TV50_SS' },
      10: { size: 65, primary: 'TV65_SS', premium: 'TV65_LG', alt: 'TV55_SS' },
      15: { size: 75, primary: 'TV75_SS', premium: 'TV75_LG', alt: 'TV65_LG' }
    },
    airRecommend: { 5: 'AP0521F', 8: 'AP0821F', 10: 'AP1023F', 20: 'AP2023K', 30: 'AP3021K' },
    purifierRecommend: { 5: 'P2200N', 10: 'CP7211N', 20: 'CHP7211N', 30: 'CHPI7400N' },
    roomShowcase: [
      { id: 'room10', label: '10평형 디럭스', pyeong: 10, count: 10, photo: 'assets/img/room-10.jpg', preset: 'r10' },
      { id: 'room8', label: '8평형 스탠다드', pyeong: 8, count: 10, photo: 'assets/img/room-8.jpg', preset: 'r8' },
      { id: 'room5', label: '5평형 컴팩트', pyeong: 5, count: 10, photo: 'assets/img/room-5.jpg', preset: 'r5' },
      { id: 'suite', label: '스위트', pyeong: 15, count: 2, photo: 'assets/img/room-suite.jpg', preset: 'rs' },
      { id: 'common', label: '공용시설', pyeong: 20, count: 2, photo: 'assets/img/lobby.jpg', preset: 'common' }
    ],
    /* 선택 슬롯 → 상품 카테고리 */
    slots: {
      tv: { label: 'TV', cat: 'tv' },
      purifier: { label: '정수기', cat: 'purifier' },
      air: { label: '공기청정기', cat: 'air' },
      bidet: { label: '비데', cat: 'bidet' },
      massage: { label: '안마의자', cat: 'massage' },
      lighting: { label: '조명', cat: 'lighting' },
      speaker: { label: '스피커', cat: 'speaker' },
      aircon: { label: '에어컨', cat: 'aircon' },
      refrigerator: { label: '냉장고·미니바', cat: 'refrigerator' },
      laundry: { label: '세탁기·건조기', cat: 'laundry' },
      styler: { label: '의류관리기', cat: 'styler' },
      cleaner: { label: '청소기', cat: 'cleaner' },
      climate: { label: '제습·가습', cat: 'climate' },
      kitchen: { label: '주방가전', cat: 'kitchen' }
    }
  };
})();
