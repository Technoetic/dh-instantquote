<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { echarts } from '../viz/echartsCore'
  import { bomOption } from '../viz/bomChart'
  import { drawChart, fitChart } from '../viz/fitChart'
  import type { BomNode } from '../data/rfqPresets'

  let { bom }: { bom: BomNode[] } = $props()
  let el: HTMLDivElement
  let chart: echarts.ECharts | null = null
  let ro: ResizeObserver | null = null

  function renderChart() {
    drawChart(chart, el, bomOption(bom, !prefersReducedMotion.current))
  }

  onMount(() => {
    chart = echarts.init(el)
    renderChart()
    ro = new ResizeObserver(() => fitChart(chart, el))
    ro.observe(el)
  })
  // prop(bom) 변경 시 차트 갱신 — {#key} 제거 후 리마운트 없이 반응
  $effect(() => { void bom; renderChart() })
  onDestroy(() => { ro?.disconnect(); chart?.dispose() })
</script>

<div class="card viz-card">
  <div class="hd"><h2><span class="no">02</span> 자재 구성(BOM) <span class="note mono">비중(%) · 샘플</span></h2></div>
  <!-- 그림 속 값은 화면 낭독기가 읽지 못하므로 바로 뒤에 같은 값을 표로 둔다 -->
  <div class="tree" role="img" aria-label="자재 비중을 칸의 크기로 나타낸 그림. 값은 이어지는 표에 있습니다.">
    <div class="canvas" aria-hidden="true" bind:this={el}></div>
  </div>
  <div class="sr-only">
    <table>
      <caption>자재 비중(샘플)</caption>
      <thead><tr><th scope="col">자재</th><th scope="col">비중</th></tr></thead>
      <tbody>
        {#each bom as b}<tr><th scope="row">{b.name}</th><td>{b.value}%</td></tr>{/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  .tree { position: relative; min-height: 280px; }
  .canvas { position: absolute; inset: 10px 18px 18px; }
</style>
