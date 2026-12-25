<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { echarts } from '../viz/echartsCore'
  import type { LeadtimeResult, LeadtimeStage } from '../data/rfqPresets'

  let { leadtime }: { leadtime: LeadtimeResult } = $props()
  let el: HTMLDivElement
  let chart: echarts.ECharts | null = null
  let ro: ResizeObserver | null = null
  let mode = $state<'standard' | 'rush'>('standard')

  const stages = $derived(mode === 'standard' ? leadtime.standard : leadtime.rush)

  function render(data: LeadtimeStage[]) {
    if (!chart) return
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
    chart.setOption({
      grid: { left: 80, right: 56, top: 16, bottom: 28 },
      animation: !prefersReducedMotion.current, animationDuration: 700, animationEasing: 'cubicOut',
      tooltip: { formatter: (p: any) => `${p.name}: ${p.value[3]}일`,
        backgroundColor: '#0E1726', borderColor: '#1F2A3D', textStyle: { color: '#E5EDF5' } },
      xAxis: {
        type: 'value',
        axisLabel: { color: '#7C8BA1', formatter: '{value}일', fontSize: 11 },
        splitLine: { lineStyle: { color: '#1F2A3D' } },
      },
      yAxis: {
        type: 'category', data: cats, inverse: true,
        axisLabel: { color: '#E5EDF5' }, axisLine: { lineStyle: { color: '#1F2A3D' } },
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
                  x: end[0] + 6, y: start[1], text: `${days}일`,
                  fill: c1, fontSize: 11, fontFamily: 'JetBrains Mono, Pretendard, Malgun Gothic, monospace',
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
          label: { show: true, formatter: 'D0', color: '#7C8BA1', fontSize: 10, position: 'start' },
          lineStyle: { color: '#7C8BA1', type: 'dashed', width: 1 },
          data: [{ xAxis: 0 }],
        },
        markPoint: {
          symbol: 'diamond', symbolSize: 14, silent: true,
          itemStyle: { color: c1, shadowColor: c1, shadowBlur: 8 },
          label: { show: true, formatter: '출하', color: '#E5EDF5', fontSize: 10, position: 'right', offset: [14, 0] },
          data: [{ coord: [totalDays, lastIdx] }],
        },
      }],
    }, true)
  }

  $effect(() => { render(stages) })
  onMount(() => {
    chart = echarts.init(el)
    render(stages)
    ro = new ResizeObserver(() => chart?.resize())
    ro.observe(el)
  })
  onDestroy(() => { ro?.disconnect(); chart?.dispose() })
</script>

<div class="card viz-card">
  <div class="hd">
    <span><span class="no">04</span> 납기 시나리오 <span class="note mono">샘플</span></span>
    <div class="toggle" role="group" aria-label="납기 방식">
      <button type="button" class:on={mode==='standard'} aria-pressed={mode==='standard'}
        onclick={() => mode='standard'}>표준 {leadtime.standardWeeks}주</button>
      <button type="button" class:on={mode==='rush'} aria-pressed={mode==='rush'}
        onclick={() => mode='rush'}>긴급 {leadtime.rushWeeks}주</button>
    </div>
  </div>
  <div class="gantt" bind:this={el}></div>
</div>

<style>
  .toggle { display: flex; gap: 6px; }
  .toggle button { font-size: 12px; padding: 5px 12px; border-radius: 7px;
    border: 1px solid var(--panel-line); background: transparent;
    color: var(--text-dim); cursor: pointer; }
  .toggle button.on { color: var(--cyan); border-color: var(--cyan-dim);
    background: rgba(34,211,238,0.08); }
  .gantt { min-height: 280px; padding: 10px 18px 18px; }
</style>
