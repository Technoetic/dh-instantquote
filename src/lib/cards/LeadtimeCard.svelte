<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { echarts } from '../viz/echartsCore'
  import { leadtimeOption } from '../viz/leadtimeChart'
  import { drawChart, fitChart } from '../viz/fitChart'
  import type { LeadtimeResult } from '../data/rfqPresets'

  let { leadtime }: { leadtime: LeadtimeResult } = $props()
  let el: HTMLDivElement
  let chart: echarts.ECharts | null = null
  let ro: ResizeObserver | null = null
  let mode = $state<'standard' | 'rush'>('standard')

  const stages = $derived(mode === 'standard' ? leadtime.standard : leadtime.rush)
  const modeName = $derived(mode === 'standard' ? '표준' : '긴급')

  function render() {
    drawChart(chart, el, leadtimeOption(stages, mode, !prefersReducedMotion.current), true)
  }

  $effect(() => { render() })
  onMount(() => {
    chart = echarts.init(el)
    render()
    ro = new ResizeObserver(() => fitChart(chart, el))
    ro.observe(el)
  })
  onDestroy(() => { ro?.disconnect(); chart?.dispose() })
</script>

<div class="card viz-card">
  <div class="hd">
    <h2><span class="no">04</span> 납기 시나리오 <span class="note mono">샘플</span></h2>
    <div class="toggle" role="group" aria-label="납기 방식">
      <button type="button" class:on={mode==='standard'} aria-pressed={mode==='standard'}
        onclick={() => mode='standard'}>표준 {leadtime.standardWeeks}주</button>
      <button type="button" class:on={mode==='rush'} aria-pressed={mode==='rush'}
        onclick={() => mode='rush'}>긴급 {leadtime.rushWeeks}주</button>
    </div>
  </div>
  <!-- 그림 속 값은 화면 낭독기가 읽지 못하므로 바로 뒤에 같은 값을 표로 둔다 -->
  <div class="gantt" role="img" aria-label="{modeName} 납기의 공정별 일정을 막대로 나타낸 그림. 값은 이어지는 표에 있습니다.">
    <div class="canvas" aria-hidden="true" bind:this={el}></div>
  </div>
  <div class="sr-only">
    <table>
      <caption>{modeName} 납기의 공정별 일정(샘플)</caption>
      <thead><tr><th scope="col">공정</th><th scope="col">시작</th><th scope="col">끝</th><th scope="col">걸리는 날</th></tr></thead>
      <tbody>
        {#each stages as s}
          <tr><th scope="row">{s.name}</th><td>{s.start + 1}일째</td><td>{s.start + s.days}일째</td><td>{s.days}일</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="units">그림의 일수는 주 5일로 센 작업일이며 샘플입니다.</p>
</div>

<style>
  .toggle { display: flex; gap: 6px; }
  .toggle button { font-family: inherit; font-size: 12px; padding: 5px 12px; border-radius: 7px;
    border: 1px solid var(--panel-line); background: transparent; white-space: nowrap;
    color: var(--text-dim); cursor: pointer; }
  .toggle button.on { color: var(--cyan); border-color: var(--cyan-dim);
    background: rgba(34,211,238,0.08); }
  .gantt { position: relative; min-height: 280px; }
  .canvas { position: absolute; inset: 10px 18px 6px; }
  .units { flex: 0 0 auto; padding: 0 18px 16px; font-size: 12px; line-height: 1.6;
    color: var(--text-dim); word-break: keep-all; }
</style>
