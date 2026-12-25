import { echarts } from './echartsCore'
import type { LeadtimeStage } from '../data/rfqPresets'

/** 공정별 간트 설정. 읽는 글자는 모두 12px 이상이고, 폭 288px 카드(320px 화면)에서도 글자가 겹치지 않게 자리를 잡았다. */
export function leadtimeOption(data: LeadtimeStage[], mode: 'standard' | 'rush', animation: boolean) {
  const cats = data.map(s => s.name)
  const c0 = mode === 'rush' ? '#FBBF24' : '#67E8F9'
  const c1 = mode === 'rush' ? '#F59E0B' : '#22D3EE'
  // 출하 마일스톤 = 가장 늦게 끝나는 공정(보통 마지막 '출하' 행)
  const ends = data.map(s => s.start + s.days)
  const totalDays = Math.max(...ends)
  const lastIdx = ends.indexOf(totalDays)
  const grad = new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: c0 }, { offset: 1, color: c1 },
  ])
  return {
    grid: { left: 58, right: 56, top: 26, bottom: 28 },
    animation, animationDuration: 700, animationEasing: 'cubicOut' as const,
    tooltip: { formatter: (p: any) => `${p.name}: ${p.value[3]}일`,
      backgroundColor: '#0E1726', borderColor: '#1F2A3D', textStyle: { color: '#E5EDF5' } },
    xAxis: {
      type: 'value', splitNumber: 4,   // 눈금을 성기게 두어 좁은 카드에서 날짜끼리 붙지 않게 한다
      axisLabel: { color: '#7C8BA1', formatter: '{value}일', fontSize: 12, hideOverlap: true },
      splitLine: { lineStyle: { color: '#1F2A3D' } },
    },
    yAxis: {
      type: 'category', data: cats, inverse: true,
      axisLabel: { color: '#E5EDF5', fontSize: 12 }, axisLine: { lineStyle: { color: '#1F2A3D' } },
      axisTick: { show: false },
    },
    series: [{
      type: 'custom',
      renderItem: (_params: any, api: any) => {
        const idx = api.value(0)
        const start = api.coord([api.value(1), idx])
        const end = api.coord([api.value(2), idx])
        const h = api.size([0, 1])[1] * 0.5
        const days = api.value(3)
        return {
          type: 'group',
          children: [
            {
              type: 'rect',
              shape: { x: start[0], y: start[1] - h / 2, width: end[0] - start[0], height: h, r: 5 },
              style: { fill: grad, shadowColor: c1, shadowBlur: 6, opacity: 0.92 },
            },
            {
              type: 'text',
              style: {
                x: end[0] + 9, y: start[1], text: `${days}일`,   // 출하 행의 마름모(반지름 7)와 겹치지 않는 거리
                fill: c1, fontSize: 12, fontFamily: 'JetBrains Mono, Pretendard, Malgun Gothic, monospace',
                verticalAlign: 'middle', textAlign: 'left',
              },
              silent: true,
            },
          ],
        }
      },
      encode: { x: [1, 2], y: 0 },
      data: data.map((s, i) => [i, s.start, s.start + s.days, s.days]),
      markLine: {
        silent: true, symbol: 'none',
        label: { show: true, formatter: '시작', color: '#7C8BA1', fontSize: 12, position: 'start' },
        lineStyle: { color: '#7C8BA1', type: 'dashed', width: 1 },
        data: [{ xAxis: 0 }],
      },
      markPoint: {
        symbol: 'diamond', symbolSize: 14, silent: true,
        itemStyle: { color: c1, shadowColor: c1, shadowBlur: 8 },
        label: { show: true, formatter: '출하', color: '#E5EDF5', fontSize: 12, position: 'right', offset: [18, 0] },
        data: [{ coord: [totalDays, lastIdx] }],
      },
    }],
  }
}
