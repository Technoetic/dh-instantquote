export interface SpecItem { label: string; value: string }
export interface SpecResult {
  items: SpecItem[]            // 전압/용량/결선/냉각/절연등급/외함
  options: string[]            // 점등할 배지 (내진/방폭/해상 등)
}
export interface BomNode { name: string; value: number; material: 'copper' | 'steel' | 'epoxy' | 'insul' | 'etc' }
export interface QuoteResult {
  low: number; high: number    // 견적 범위 (만원)
  marginPct: number            // 기준 마진율(%)
}
export interface LeadtimeStage { name: string; start: number; days: number } // start=착수일(offset), days=작업일(주 5일)
export interface LeadtimeResult { standard: LeadtimeStage[]; rush: LeadtimeStage[]; standardWeeks: number; rushWeeks: number }
export interface RfqPreset {
  key: string
  chip: string                 // 카드 라벨 (데이터센터 등)
  rfqLine: string              // 화면에 나오는 요청 한 줄
  subtitle: string             // 카드 보조 설명
  spec: SpecResult
  bom: BomNode[]
  quote: QuoteResult
  leadtime: LeadtimeResult
}

// 화면에 나오는 값은 모두 미리 적어 둔 샘플이다. 공정의 일수는 주 5일로 센 작업일이라, 마지막 공정이 끝나는 날은 주 수(standardWeeks·rushWeeks)에 5를 곱한 값이다.
export const RFQ_PRESETS: RfqPreset[] = [
  {
    key: 'datacenter',
    chip: '데이터센터',
    rfqLine: '22.9kV / 2000kVA / 몰드 / AI 데이터센터 / 내진 / 8월 납기',
    subtitle: '전기를 많이 쓰는 곳 · 지진에 견디는 설계',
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
      options: ['내진(지진에 견딤)', '강제 송풍(AF)', '저소음'],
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
        { name: '권선', start: 0, days: 4 },
        { name: '진공주형', start: 4, days: 3 },
        { name: '경화', start: 7, days: 2 },
        { name: '코어적층', start: 4, days: 4 },
        { name: '총조립', start: 9, days: 3 },
        { name: '전수시험', start: 12, days: 2 },
        { name: '출하', start: 14, days: 1 },
      ],
      standardWeeks: 5, rushWeeks: 3,
    },
  },
  {
    key: 'parking',
    chip: '지하주차장',
    rfqLine: '22.9kV / 1000kVA / 몰드 / 지하주차장 / 9월 납기',
    subtitle: '도심 건물 · 불이 붙어도 스스로 꺼지는 소재 · 기름을 쓰지 않는 방식',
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
      options: ['자기소화성(스스로 꺼짐)', '저소음'],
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
        { name: '권선', start: 0, days: 5 },
        { name: '진공주형', start: 5, days: 3 },
        { name: '경화', start: 8, days: 3 },
        { name: '코어적층', start: 5, days: 5 },
        { name: '총조립', start: 12, days: 4 },
        { name: '전수시험', start: 16, days: 3 },
        { name: '출하', start: 19, days: 1 },
      ],
      rush: [
        { name: '권선', start: 0, days: 3 },
        { name: '진공주형', start: 3, days: 2 },
        { name: '경화', start: 5, days: 1 },
        { name: '코어적층', start: 3, days: 3 },
        { name: '총조립', start: 6, days: 2 },
        { name: '전수시험', start: 8, days: 1 },
        { name: '출하', start: 9, days: 1 },
      ],
      standardWeeks: 4, rushWeeks: 2,
    },
  },
  {
    key: 'marine',
    chip: '해상용',
    rfqLine: '6.6kV / 1500kVA / 몰드 / 해상플랜트 / 방폭 / 11월 납기',
    subtitle: '바다 위 시설 · 폭발을 막고 습기와 진동에 견디는 설계',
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
      options: ['방폭(폭발 방지)', '방습 코팅', '내진동(진동에 견딤)', '염해 대응(소금기에 견딤)'],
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
        { name: '권선', start: 0, days: 9 },
        { name: '진공주형', start: 9, days: 4 },
        { name: '경화', start: 13, days: 3 },
        { name: '코어적층', start: 9, days: 6 },
        { name: '총조립', start: 17, days: 8 },
        { name: '전수시험', start: 25, days: 4 },
        { name: '출하', start: 29, days: 1 },
      ],
      rush: [
        { name: '권선', start: 0, days: 4 },
        { name: '진공주형', start: 4, days: 2 },
        { name: '경화', start: 6, days: 2 },
        { name: '코어적층', start: 4, days: 4 },
        { name: '총조립', start: 8, days: 3 },
        { name: '전수시험', start: 11, days: 3 },
        { name: '출하', start: 14, days: 1 },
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

// 구리 가중치: 구리 비중을 38%로 놓은 가정값. 견적 카드와 자재 카드 설명이 같은 값을 쓴다.
export const COPPER_WEIGHT = 0.38

// 샘플 계산식: 구리 지수(80~140, 100=기준)가 1 오르면 마진율을 0.38%p 낮추고 견적 범위를 0.38% 올린다.
// 화면에 변화를 보여 주려고 만든 식이다. 실제 시세나 원가와는 맞지 않는다.
export function adjustMargin(baseMarginPct: number, copperIdx: number, copperWeight = COPPER_WEIGHT): number {
  const deltaPct = (copperIdx - 100) * copperWeight
  return +(baseMarginPct - deltaPct).toFixed(1)
}
export function adjustQuote(low: number, high: number, copperIdx: number, copperWeight = COPPER_WEIGHT): [number, number] {
  const f = 1 + ((copperIdx - 100) / 100) * copperWeight
  return [Math.round(low * f), Math.round(high * f)]
}

// 원가 구성: 따로 정한 단가 없이 견적 중앙값과 마진율에서 거꾸로 계산한다.
// 견적(중앙값) = 원가 / (1 - 마진율). 원가 = 재료비 + 가공비 + 관리비.
export interface CostStep { name: string; value: number; kind: 'material' | 'process' | 'overhead' | 'margin' }
export function costBreakdown(quote: QuoteResult, copperIdx: number): { steps: CostStep[]; total: number } {
  const mid = (quote.low + quote.high) / 2          // 견적 중앙값(만원)
  const adjMid = mid * (1 + ((copperIdx - 100) / 100) * COPPER_WEIGHT)
  const margin = adjustMargin(quote.marginPct, copperIdx)
  const cost = adjMid * (1 - margin / 100)          // 총 원가
  const profit = adjMid - cost                       // 이익(음수 가능 = 역마진)
  // 원가 안의 비율은 가정값: 재료비 64% / 가공비 23% / 관리비 13%
  const total = Math.round(adjMid)
  const process = Math.round(cost * 0.23)
  const overhead = Math.round(cost * 0.13)
  const gain = Math.round(profit)
  // 만원 단위로 보여 주므로, 반올림 차이(1~2만 원)는 가장 큰 재료비에 넣어 네 항목의 합이 합계와 꼭 맞게 한다
  const material = total - process - overhead - gain
  return {
    total,
    steps: [
      { name: '재료비', value: material, kind: 'material' },
      { name: '가공비', value: process, kind: 'process' },
      { name: '관리비', value: overhead, kind: 'overhead' },
      { name: '이익', value: gain, kind: 'margin' },
    ],
  }
}
