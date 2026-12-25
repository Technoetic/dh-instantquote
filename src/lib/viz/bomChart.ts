import { echarts } from './echartsCore'
import { MATERIAL_COLORS, COPPER_WEIGHT, type BomNode } from '../data/rfqPresets'

// 자재색을 상단 +12% 밝게 → 하단 원색 세로 그라데이션
function lighten(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.min(255, ((n >> 16) & 255) + amt)
  const g = Math.min(255, ((n >> 8) & 255) + amt)
  const b = Math.min(255, (n & 255) + amt)
  return `rgb(${r},${g},${b})`
}
function grad(hex: string) {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: lighten(hex, 28) },
    { offset: 1, color: hex },
  ])
}

const LIGHT = '#F2F8FD', DARK = '#0B1220'

/** WCAG 상대 휘도. 색은 #rrggbb나 rgb(r,g,b)로 적는다. */
function luminance(color: string): number {
  const rgb = color.startsWith('#')
    ? [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
    : color.match(/\d+/g)!.map(Number)
  const [r, g, b] = rgb.map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}
/** 칸 색 위에서 더 잘 읽히는 글자 색. 그러데이션은 양 끝 색 가운데 대비가 낮은 쪽으로 견준다. */
function textOn(colors: string[]): string {
  const worst = (text: string) => Math.min(...colors.map(c => contrast(text, c)))
  return worst(LIGHT) >= worst(DARK) ? LIGHT : DARK
}

/** 자재 비중 트리맵 설정. 읽는 글자는 모두 12px 이상이다. */
export function bomOption(bom: BomNode[], animation: boolean) {
  return {
    tooltip: {
      formatter: (p: any) => {
        const base = `${p.data?.title ?? p.name}: ${p.value}%`
        // 구리는 견적 카드의 계산식과 같은 가중치로 마진율 변화를 알려 준다
        if (p.data?.material === 'copper') {
          const pp = (10 * COPPER_WEIGHT).toFixed(1)
          return `${base}<br/><span style="color:#7C8BA1">구리 지수 +10 → 마진율 −${pp}%p (샘플 계산식)</span>`
        }
        return base
      },
      backgroundColor: '#0E1726', borderColor: '#1F2A3D', textStyle: { color: '#E5EDF5' },
    },
    animation, animationDuration: 750, animationEasing: 'cubicOut' as const,
    series: [{
      type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false },
      width: '100%', height: '100%',   // 기본값은 80%라 좁은 카드에서 이름이 잘린다
      squareRatio: 1,                  // 칸을 정사각형에 가깝게 나눈다. 기본값은 좁은 카드에서 폭이 좁은 칸을 만든다
      label: {
        show: true, fontWeight: 700, fontFamily: 'Pretendard', fontSize: 13, lineHeight: 16,
      },
      itemStyle: { borderColor: '#0B1220', borderWidth: 2, gapWidth: 3, borderRadius: 4 },
      emphasis: { itemStyle: { borderColor: '#22D3EE', borderWidth: 2 } },
      data: bom.map(b => {
        const color = grad(MATERIAL_COLORS[b.material])
        return {
          name: `${b.name.replace(/ /g, '\n').replace('·', '·\n')}\n${b.value}%`, value: b.value,   // 좁은 칸에서도 자재 이름이 잘리지 않게 줄을 나눈다
          title: b.name, material: b.material,
          label: { color: textOn(color.colorStops.map(stop => stop.color)) },
          itemStyle: { color },
          emphasis: { itemStyle: { color } },   // 정하지 않으면 마우스를 올렸을 때 칸이 밝아져 글자 대비가 떨어진다
        }
      }),
    }],
  }
}
