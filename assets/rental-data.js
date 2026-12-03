/* 모두의 솔루션 — 렌탈 견적 비교 데이터
 * 실제 견적이 아니라 화면 검증용 예시 데이터입니다.
 * 새 렌탈사를 추가할 때는 vendors 배열에 항목을 추가하면
 * 비교·최저가 자동 선택·상세 페이지에 자동 반영됩니다.
 * 실제 계약 단가는 상담 후 이 파일의 terms/install/payback만 교체하세요.
 */
(function () {
  const packages = {
    open: {
      id: 'open',
      label: '오픈 패키지',
      baseMonthly: 3050000,
      baseRooms: 30,
      desc: '개업 전 객실·공용시설 세팅',
      items: [
        { label: '객실 가전', weight: 0.46 },
        { label: 'TV·IPTV', weight: 0.22 },
        { label: '침구·린넨', weight: 0.16 },
        { label: '통신·인터넷', weight: 0.08 },
        { label: '공용시설', weight: 0.08 }
      ]
    },
    operate: {
      id: 'operate',
      label: '운영 패키지',
      baseMonthly: 1850000,
      baseRooms: 30,
      desc: '운영 중 린넨·소모품·기기 추가',
      items: [
        { label: '객실 가전', weight: 0.35 },
        { label: 'TV·IPTV', weight: 0.10 },
        { label: '침구·린넨', weight: 0.30 },
        { label: '통신·인터넷', weight: 0.10 },
        { label: '공용시설', weight: 0.15 }
      ]
    },
    renew: {
      id: 'renew',
      label: '리뉴얼 패키지',
      baseMonthly: 2400000,
      baseRooms: 30,
      desc: '노후 객실 가전·침구 교체',
      items: [
        { label: '객실 가전', weight: 0.50 },
        { label: 'TV·IPTV', weight: 0.25 },
        { label: '침구·린넨', weight: 0.10 },
        { label: '통신·인터넷', weight: 0.05 },
        { label: '공용시설', weight: 0.10 }
      ]
    }
  };

  /* 업체명은 화면에 노출하지 않습니다.
     label은 비교용 익명 코드(A안, B안...)입니다.
     terms: 약정 개월별 기준가 배수
     paybackRate: 월 렌탈료 × 약정개월 대비 예상 수익 쉐어 비율
  */
  const vendors = [
    {
      id: 'A', label: 'A안', management: 'visit', managementLabel: '방문관리',
      coverage: '전국', asHours: 24, installDays: 4, minRooms: 10,
      installPerRoom: 0, paybackRate: 0.025,
      terms: { 36: 1.07, 48: 1.01, 60: 0.96 },
      validUntil: '2026-12-31',
      note: '전국 방문관리 · 설치 4일 · AS 24시간'
    },
    {
      id: 'B', label: 'B안', management: 'visit', managementLabel: '방문관리',
      coverage: '전국', asHours: 12, installDays: 3, minRooms: 10,
      installPerRoom: 0, paybackRate: 0.030,
      terms: { 36: 1.04, 48: 0.98, 60: 0.92 },
      validUntil: '2026-12-31',
      note: '전국 방문관리 · 설치 3일 · AS 12시간'
    },
    {
      id: 'C', label: 'C안', management: 'self', managementLabel: '자가관리',
      coverage: '수도권', asHours: 48, installDays: 6, minRooms: 15,
      installPerRoom: 0, paybackRate: 0.015,
      terms: { 36: 1.09, 48: 1.03, 60: 0.98 },
      validUntil: '2026-12-31',
      note: '수도권 자가관리 · 설치 6일 · AS 48시간'
    },
    {
      id: 'D', label: 'D안', management: 'visit', managementLabel: '방문관리',
      coverage: '전국', asHours: 24, installDays: 5, minRooms: 10,
      installPerRoom: 0, paybackRate: 0.020,
      terms: { 36: 0.99, 48: 0.96, 60: 0.94 },
      validUntil: '2026-12-31',
      note: '36개월 단기 최적 · 전국 방문관리'
    },
    {
      id: 'E', label: 'E안', management: 'self', managementLabel: '자가관리',
      coverage: '전국', asHours: 48, installDays: 7, minRooms: 20,
      installPerRoom: 0, paybackRate: 0.010,
      terms: { 36: 1.03, 48: 1.00, 60: 0.99 },
      validUntil: '2026-12-31',
      note: '전국 자가관리 · 대량 계약형'
    },
    {
      id: 'F', label: 'F안', management: 'visit', managementLabel: '방문관리',
      coverage: '전국', asHours: 24, installDays: 4, minRooms: 10,
      installPerRoom: 0, paybackRate: 0.035,
      terms: { 36: 1.08, 48: 1.05, 60: 1.02 },
      validUntil: '2026-12-31',
      note: '수익 쉐어형 · 전국 방문관리'
    },
    {
      id: 'G', label: 'G안', management: 'visit', managementLabel: '방문관리',
      coverage: '전국', asHours: 12, installDays: 3, minRooms: 10,
      installPerRoom: 0, paybackRate: 0.020,
      terms: { 36: 1.01, 48: 0.99, 60: 0.96 },
      validUntil: '2026-12-31',
      note: '빠른 설치 · 전국 방문관리'
    },
    {
      id: 'H', label: 'H안', management: 'self', managementLabel: '자가관리',
      coverage: '지방', asHours: 72, installDays: 8, minRooms: 20,
      installPerRoom: 0, paybackRate: 0.005,
      terms: { 36: 1.11, 48: 1.06, 60: 1.00 },
      validUntil: '2026-12-31',
      note: '지방 자가관리 · 설치 8일'
    }
  ];

  const productBase = {
    appliance: 25000,
    bedding: 12000,
    mattress: 39000,
    telecom: 11000,
    insurance: 0,
    operating: 8900,
    amenity: 1900,
    fb: 7000
  };

  window.RENTAL_DATA = {
    meta: {
      updated: '2026-12-03',
      validUntil: '2026-12-31',
      note: '화면 검증용 예시 견적입니다. 실제 상담 견적과 다를 수 있습니다.'
    },
    packages: packages,
    vendors: vendors,
    productBase: productBase
  };
})();
