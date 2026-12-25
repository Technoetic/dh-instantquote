import type { echarts } from './echartsCore'

/** 그릴 자리의 크기가 바뀌었으면 차트를 그 크기에 맞춘다. */
export function fitChart(chart: echarts.ECharts | null, el: HTMLElement) {
  if (chart && (chart.getWidth() !== el.clientWidth || chart.getHeight() !== el.clientHeight)) chart.resize()
}

/**
 * 새 값을 그린다. 예시를 바꾸면 옆 카드의 글이 길어져 그릴 자리도 함께 커질 수 있다.
 * ECharts 트리맵은 움직이는 도중에 크기가 바뀌면 옛 크기로 끝나 아래쪽이 비므로, 크기를 먼저 맞춘 다음 값을 넣는다.
 */
export function drawChart(chart: echarts.ECharts | null, el: HTMLElement, option: Parameters<echarts.ECharts['setOption']>[0], notMerge = false) {
  fitChart(chart, el)
  chart?.setOption(option, notMerge)
}
