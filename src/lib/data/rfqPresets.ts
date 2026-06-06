export interface SpecItem { label: string; value: string }
export interface SpecResult {
  items: SpecItem[]            // 전압/용량/결선/냉각/절연등급/외함
  options: string[]            // 점등할 배지 (내진/방폭/해상 등)
}
export interface BomNode { name: string; value: number; material: 'copper' | 'steel' | 'epoxy' | 'insul' | 'etc' }
export interface QuoteResult {
  low: number; high: number    // 견적 레인지 (만원)
  marginPct: number            // 기준 마진율(%)
}
export interface LeadtimeStage { name: string; start: number; days: number } // start=착수일(offset)
export interface LeadtimeResult { standard: LeadtimeStage[]; rush: LeadtimeStage[]; standardWeeks: number; rushWeeks: number }
export interface RfqPreset {
  key: string
  chip: string                 // 카드 라벨 (데이터센터 등)
  rfqLine: string              // 자동타이핑될 한 줄
  subtitle: string             // 카드 보조 설명
  spec: SpecResult
  bom: BomNode[]
  quote: QuoteResult
  leadtime: LeadtimeResult
}

export const RFQ_PRESETS: RfqPreset[] = [
  {
    key: 'datacenter',
    chip: '데이터센터',
    rfqLine: '22.9kV / 2000kVA / 몰드 / AI 데이터센터 / 내진 / 8월 납기',
    subtitle: 'AI 슈퍼사이클 · 고부하 · 내진 요구',
    spec: {
      items: [
        { label: '1차 전압', value: '22.9 kV' },
        { label: '용량', value: '2,000 kVA' },
        { label: '형식', value: '몰드(건식)' },
        { label: '결선', value: 'Dyn11' },
        { label: '냉각', value: 'AN/AF' },
        { label: '절연등급', value: 'F종 (155℃)' },
        { label: '외함', value: 'IP31 강제냉각' },
      ],
      options: ['내진 설계', 'AF 강제송풍', '저소음'],
    },
    bom: [
      { name: '권선 (구리)', value: 38, material: 'copper' },
      { name: '코어 (규소강판)', value: 27, material: 'steel' },
      { name: '에폭시 수지', value: 14, material: 'epoxy' },
      { name: '절연재', value: 9, material: 'insul' },
      { name: '외함·부속', value: 12, material: 'etc' },
    ],
    quote: { low: 4820, high: 5310, marginPct: 8.4 },
    leadtime: {
      standard: [
        { name: '권선', start: 0, days: 7 },
        { name: '진공주형', start: 7, days: 4 },
        { name: '경화', start: 11, days: 3 },
        { name: '코어적층', start: 7, days: 6 },
        { name: '총조립', start: 15, days: 6 },
        { name: '전수시험', start: 21, days: 3 },
        { name: '출하', start: 24, days: 1 },
      ],
      rush: [
        { name: '권선', start: 0, days: 5 },
        { name: '진공주형', start: 5, days: 3 },
        { name: '경화', start: 8, days: 2 },
        { name: '코어적층', start: 5, days: 4 },
        { name: '총조립', start: 11, days: 4 },
        { name: '전수시험', start: 15, days: 2 },
        { name: '출하', start: 17, days: 1 },
      ],
      standardWeeks: 5, rushWeeks: 3,
    },
  },
  {
    key: 'parking',
    chip: '지하주차장',
    rfqLine: '22.9kV / 1000kVA / 몰드 / 지하주차장 / 9월 납기',
    subtitle: '도심 빌딩 · 자기소화성 · 무유증',
    spec: {
      items: [
        { label: '1차 전압', value: '22.9 kV' },
        { label: '용량', value: '1,000 kVA' },
        { label: '형식', value: '몰드(건식)' },
        { label: '결선', value: 'Dyn11' },
        { label: '냉각', value: 'AN' },
        { label: '절연등급', value: 'F종 (155℃)' },
        { label: '외함', value: 'IP21' },
      ],
      options: ['자기소화성', '저소음'],
    },
    bom: [
      { name: '권선 (구리)', value: 35, material: 'copper' },
      { name: '코어 (규소강판)', value: 29, material: 'steel' },
      { name: '에폭시 수지', value: 15, material: 'epoxy' },
      { name: '절연재', value: 9, material: 'insul' },
      { name: '외함·부속', value: 12, material: 'etc' },
    ],
    quote: { low: 2680, high: 2960, marginPct: 9.1 },
    leadtime: {
      standard: [
        { name: '권선', start: 0, days: 6 },
        { name: '진공주형', start: 6, days: 3 },
        { name: '경화', start: 9, days: 3 },
        { name: '코어적층', start: 6, days: 5 },
        { name: '총조립', start: 13, days: 5 },
        { name: '전수시험', start: 18, days: 3 },
        { name: '출하', start: 21, days: 1 },
      ],
      rush: [
        { name: '권선', start: 0, days: 4 },
        { name: '진공주형', start: 4, days: 2 },
        { name: '경화', start: 6, days: 2 },
        { name: '코어적층', start: 4, days: 3 },
        { name: '총조립', start: 9, days: 3 },
        { name: '전수시험', start: 12, days: 2 },
        { name: '출하', start: 14, days: 1 },
      ],
      standardWeeks: 4, rushWeeks: 2,
    },
  },
  {
    key: 'marine',
    chip: '해상용',
    rfqLine: '6.6kV / 1500kVA / 몰드 / 해상플랜트 / 방폭 / 11월 납기',
    subtitle: '특수환경 ODM · 방폭 · 방습·내진동',
    spec: {
      items: [
        { label: '1차 전압', value: '6.6 kV' },
        { label: '용량', value: '1,500 kVA' },
        { label: '형식', value: '몰드(해상용)' },
        { label: '결선', value: 'Dyn11' },
        { label: '냉각', value: 'AN/AF' },
        { label: '절연등급', value: 'H종 (180℃)' },
        { label: '외함', value: 'IP56 방식' },
      ],
      options: ['방폭(Ex)', '방습 코팅', '내진동', '염해 대응'],
    },
    bom: [
      { name: '권선 (구리)', value: 36, material: 'copper' },
      { name: '코어 (규소강판)', value: 25, material: 'steel' },
      { name: '에폭시 수지', value: 16, material: 'epoxy' },
      { name: '절연재', value: 10, material: 'insul' },
      { name: '외함·부속', value: 13, material: 'etc' },
    ],
    quote: { low: 4150, high: 4720, marginPct: 7.2 },
    leadtime: {
      standard: [
        { name: '권선', start: 0, days: 8 },
        { name: '진공주형', start: 8, days: 4 },
        { name: '경화', start: 12, days: 3 },
        { name: '코어적층', start: 8, days: 6 },
        { name: '총조립', start: 16, days: 7 },
        { name: '전수시험', start: 23, days: 4 },
        { name: '출하', start: 27, days: 1 },
      ],
      rush: [
        { name: '권선', start: 0, days: 6 },
        { name: '진공주형', start: 6, days: 3 },
        { name: '경화', start: 9, days: 2 },
        { name: '코어적층', start: 6, days: 4 },
        { name: '총조립', start: 12, days: 5 },
        { name: '전수시험', start: 17, days: 3 },
        { name: '출하', start: 20, days: 1 },
      ],
      standardWeeks: 6, rushWeeks: 3,
    },
  },
]

export const MATERIAL_COLORS: Record<BomNode['material'], string> = {
  copper: '#C77B3B',
  steel: '#9CA3AF',
  epoxy: '#22D3EE',
  insul: '#5B8BB0',
  etc: '#3E5068',
}

// 구리 시세 민감도 — 구리는 BOM의 ~38% 비중. 견적/BOM tooltip이 같은 출처를 쓴다.
export const COPPER_WEIGHT = 0.38

// 구리 시세 슬라이더(80~140, 100=현재) → 마진율 변동 계산 (더미 모델: 구리는 BOM의 ~38% 비중,
// 시세 1% 상승 시 원가 약 0.38%p 상승 → 마진율에서 차감). 시각화 전용, 물리정확 아님.
export function adjustMargin(baseMarginPct: number, copperIdx: number, copperWeight = COPPER_WEIGHT): number {
  const deltaPct = (copperIdx - 100) * copperWeight
  return +(baseMarginPct - deltaPct).toFixed(1)
}
export function adjustQuote(low: number, high: number, copperIdx: number, copperWeight = COPPER_WEIGHT): [number, number] {
  const f = 1 + ((copperIdx - 100) / 100) * copperWeight
  return [Math.round(low * f), Math.round(high * f)]
}

// 원가 분해(워터폴) — 별도 가짜 단가 없이 견적·마진에서 역산.
// 견적(중앙값) = 원가 / (1 - 마진). 원가 = 재료비 + 가공비 + 관리비.
// 변압기 제조 통념: 재료비 비중이 가장 큼(특히 구리/규소강). 구리 시세 연동.
export interface CostStep { name: string; value: number; kind: 'material' | 'process' | 'overhead' | 'margin' }
export function costBreakdown(quote: QuoteResult, copperIdx: number): { steps: CostStep[]; total: number } {
  const mid = (quote.low + quote.high) / 2          // 견적 중앙값(만원)
  const adjMid = mid * (1 + ((copperIdx - 100) / 100) * COPPER_WEIGHT)
  const margin = adjustMargin(quote.marginPct, copperIdx)
  const cost = adjMid * (1 - margin / 100)          // 총 원가
  const profit = adjMid - cost                       // 이익(음수 가능 = 역마진)
  // 원가 내부 통념 비율: 재료비 64% / 가공비 23% / 관리비 13%
  const material = cost * 0.64
  const process = cost * 0.23
  const overhead = cost * 0.13
  return {
    total: Math.round(adjMid),
    steps: [
      { name: '재료비', value: Math.round(material), kind: 'material' },
      { name: '가공비', value: Math.round(process), kind: 'process' },
      { name: '관리비', value: Math.round(overhead), kind: 'overhead' },
      { name: '이익', value: Math.round(profit), kind: 'margin' },
    ],
  }
}
