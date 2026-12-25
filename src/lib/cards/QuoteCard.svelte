<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { mountGauge, type GaugeHandle } from '../viz/marginGauge'
  import { adjustMargin, adjustQuote, costBreakdown, type QuoteResult, type CostStep } from '../data/rfqPresets'
  import { man, won } from '../format'

  let { quote }: { quote: QuoteResult } = $props()
  let gaugeEl: HTMLDivElement
  let gauge = $state<GaugeHandle | null>(null)
  let copperIdx = $state(100)

  // 슬라이더의 범위와 눈금. at은 왼쪽 끝 0, 오른쪽 끝 1로 본 자리다(100은 가운데가 아니라 3분의 1 지점)
  const MIN = 80, MAX = 140
  const at = (index: number) => (index - MIN) / (MAX - MIN)
  const TICKS = [MIN, 100, MAX]

  const margin = $derived(adjustMargin(quote.marginPct, copperIdx))
  const range = $derived(adjustQuote(quote.low, quote.high, copperIdx))
  const cost = $derived(costBreakdown(quote, copperIdx))

  const STEP_COLOR: Record<CostStep['kind'], string> = {
    material: '#C77B3B', process: '#5B8BB0', overhead: '#3E5068', margin: '#10B981',
  }
  // 누적 막대 폭(%): 이익이 음수면(역마진) 0으로 클램프해 시각 안정
  const stepPct = $derived.by(() => {
    const sum = cost.steps.reduce((s, x) => s + Math.max(0, x.value), 0) || 1
    return cost.steps.map(x => Math.max(0, x.value) / sum * 100)
  })

  $effect(() => {
    const m = margin
    const g = gauge
    g?.update(m)
  })
  onMount(async () => { gauge = await mountGauge(gaugeEl, prefersReducedMotion.current) })
  onDestroy(() => gauge?.destroy())

  // 처음 나타날 때 한 번만 숫자가 올라간다. 움직임 줄이기면 바로 실제 값을 보여 준다
  let grow = $state(1)
  onMount(() => {
    if (prefersReducedMotion.current) return
    const t0 = performance.now()
    let raf = 0
    const step = () => {
      const p = (performance.now() - t0) / 750
      grow = p < 1 ? 1 - Math.pow(2, -10 * p) : 1
      if (p < 1) raf = requestAnimationFrame(step)
    }
    step()
    return () => cancelAnimationFrame(raf)
  })
</script>

<div class="card viz-card card--anchor">
  <div class="hd">
    <h2><span class="no">03</span> 견적 <span class="note mono">샘플</span></h2>
    <span class="note mono">구리 지수에 따라 다시 계산</span>
  </div>
  <div class="body">
    <div class="price">
      <!-- 단일 KPI: 견적 금액이 화면의 주인공 -->
      <div class="kpi-label mono">견적 범위 · 샘플</div>
      <div class="kpi">
        <span class="sum"><span class="amt mono">{man(range[0] * grow)}</span><span class="tilde">~</span></span><span class="sum"><span class="amt mono">{man(range[1] * grow)}</span><span class="unit">&nbsp;원</span></span>
      </div>
    </div>
    <div class="control">
      <div class="sliderbox">
        <div class="slabel">
          <label for="copper-index">구리 지수</label>
          <span class="mono" class:hi={copperIdx>100} class:lo={copperIdx<100}>
            {copperIdx} {copperIdx===100?'(기준)':copperIdx>100?'▲':'▼'}
          </span>
        </div>
        <input id="copper-index" type="range" min={MIN} max={MAX} bind:value={copperIdx} style="--at:{at(copperIdx)}" />
        <div class="ticks mono" aria-hidden="true">
          {#each TICKS as tick}<span style="--at:{at(tick)}">{tick}</span>{/each}
        </div>
      </div>
      <p class="hint">샘플 계산식입니다. 실제 견적이나 원가 판단에 쓰지 마세요.</p>
    </div>
    <div class="right">
      <div class="gauge" role="img" aria-label="마진율 게이지: {margin.toFixed(1)}%(샘플). 눈금은 0~14%입니다.">
        <div class="canvas" aria-hidden="true" bind:this={gaugeEl}></div>
      </div>
      <div class="gauge-cap mono">마진율 · 샘플</div>
    </div>
  </div>

  <!-- 원가 구성: 재료비 + 가공비 + 관리비 + 이익 = 견적 중앙값(구리 지수에 따라 다시 계산) -->
  <div class="cost">
    <div class="cost-hd">
      <span class="cost-title mono">원가 구성 · 샘플 계산식</span>
      <span class="cost-total mono">합계 {won(cost.total)}</span>
    </div>
    <div class="cost-bar" role="img" aria-label="원가 구성을 나눈 막대. 값은 이어지는 목록에 있습니다.">
      {#each cost.steps as s, i}
        {#if stepPct[i] > 0}
          <div class="seg" style="width:{stepPct[i]}%; background:{STEP_COLOR[s.kind]}"
               title="{s.name}: {won(s.value)}"></div>
        {/if}
      {/each}
    </div>
    <ul class="cost-legend" aria-label="원가 구성 값(샘플 계산식)">
      {#each cost.steps as s}
        <li class="lg">
          <i style="background:{STEP_COLOR[s.kind]}"></i>{s.name}
          <b class="mono">{won(s.value)}</b>
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  /* 앵커 카드 — 4카드 중 유일하게 시각 차등 */
  .card { position: relative; background: var(--panel);
    border: 1px solid var(--panel-line); border-radius: 14px;
    container-type: inline-size; }   /* 아래 cqi와 @container가 이 카드의 폭을 기준으로 삼는다 */
  .card--anchor {
    background: linear-gradient(180deg, #172238 0%, #131C2E 32%);
    border-color: rgba(34,211,238,0.25);
    box-shadow: inset 0 1px 0 rgba(165,243,252,0.06), 0 10px 30px rgba(0,0,0,0.45),
      0 0 0 1px rgba(34,211,238,0.08);
  }
  .card--anchor::before { content: ''; position: absolute; top: 0; left: 18px; right: 18px;
    height: 2px; border-radius: 2px;
    background: linear-gradient(90deg, transparent, var(--cyan), transparent);
    box-shadow: 0 0 12px var(--cyan); opacity: 0.7; }
  .body { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); column-gap: 16px;
    padding: 16px 18px 10px; align-content: center; align-items: center; }

  /* KPI — 화면 단일 주인공 */
  .kpi-label { font-size: 12px; color: var(--text-dim); letter-spacing: 0.04em; margin-bottom: 6px; }
  /* 금액은 숫자와 단위가 한 덩어리라, 줄이 바뀌어도 '~' 뒤에서만 바뀐다.
     글자는 카드 폭에 맞춰 줄어 한 줄에 들어간다. 첫 font-size는 cqi를 모르는 브라우저용이다 */
  .kpi { display: flex; align-items: baseline; flex-wrap: wrap; line-height: 1.2;
    font-size: 26px; font-size: min(36px, 5.2cqi); }
  .kpi .sum { display: inline-flex; align-items: baseline; white-space: nowrap; }
  .kpi .amt { font-weight: 700; color: #F2F8FD; letter-spacing: -0.01em; }
  .kpi .unit { font-size: max(12px, .6em); color: var(--text-dim); }
  .kpi .tilde { color: var(--text-dim); }

  .sliderbox { margin-top: 18px; }
  .slabel { display: flex; justify-content: space-between; font-size: 12px;
    color: var(--text-dim); margin-bottom: 8px; }
  .slabel .hi { color: var(--red); } .slabel .lo { color: var(--emerald); }
  /* 손잡이 폭을 브라우저에 맡기지 않고 정해 둔다. 손잡이 가운데는 양 끝에서 폭의 절반만큼 안쪽까지만 가므로,
     눈금 숫자도 같은 식으로 놓아야 손잡이와 맞는다 */
  .sliderbox { --thumb: 18px; }
  input[type=range] { appearance: none; -webkit-appearance: none; display: block; width: 100%; height: 24px;
    margin: 0; background: transparent; cursor: pointer;
    forced-color-adjust: none;   /* 고대비 모드에서도 손잡이와 막대가 사라지지 않게 */
    --fill: calc(var(--thumb) / 2 + var(--at) * (100% - var(--thumb)));
    --rail: linear-gradient(90deg, var(--cyan) var(--fill), #2B3A52 var(--fill)); }
  input[type=range]::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: var(--rail); }
  input[type=range]::-moz-range-track { height: 6px; border-radius: 3px; background: var(--rail); }
  input[type=range]::-webkit-slider-thumb { appearance: none; -webkit-appearance: none;
    width: var(--thumb); height: var(--thumb); margin-top: -6px;
    border: none; border-radius: 50%; background: var(--cyan); }
  input[type=range]::-moz-range-thumb { width: var(--thumb); height: var(--thumb);
    border: none; border-radius: 50%; background: var(--cyan); }
  input[type=range]:focus-visible { outline: 2px solid var(--cyan); outline-offset: 2px; border-radius: 6px; }
  .ticks { position: relative; height: 18px; font-size: 12px; line-height: 18px;
    color: var(--text-dim); margin-top: 2px; }
  .ticks span { position: absolute; transform: translateX(-50%);
    left: calc(var(--thumb) / 2 + var(--at) * (100% - var(--thumb))); }
  .hint { font-size: 12px; line-height: 1.5; color: var(--text-dim); margin-top: 10px; word-break: keep-all; }

  .right { grid-area: 1 / 2 / span 2; display: flex; flex-direction: column; align-items: center; }
  .gauge, .canvas { height: 150px; width: 100%; }
  .gauge-cap { font-size: 12px; color: var(--text-dim); margin-top: -8px; }

  /* 휴대폰 폭: 금액은 카드 폭을 다 쓰고, 그 아래에 슬라이더와 게이지가 나란히 선다 */
  @container (max-width: 400px) {
    .price { grid-column: 1 / -1; }
    .right { grid-row: 2; }
    .kpi { font-size: min(36px, 9.2cqi); }
  }

  /* 원가 구성 */
  .cost { padding: 0 18px 16px; margin-top: auto; }
  .cost-hd { display: flex; justify-content: space-between; align-items: baseline;
    flex-wrap: wrap; gap: 2px 12px; margin-bottom: 7px; }
  .cost-title { font-size: 12px; color: var(--text-dim); letter-spacing: 0.03em; }
  .cost-total { font-size: 12px; color: var(--text); }
  .cost-bar { display: flex; height: 14px; border-radius: 7px; overflow: hidden;
    background: #0A1019; border: 1px solid var(--panel-line); }
  .seg { height: 100%; transition: width .35s cubic-bezier(.2,.8,.2,1); }
  .seg:not(:last-child) { border-right: 1px solid rgba(11,18,32,0.5); }
  .cost-legend { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 8px; list-style: none; }
  .lg { display: flex; align-items: center; gap: 5px; font-size: 12px; white-space: nowrap; color: var(--text-dim); }
  .lg i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
  .lg b { color: var(--text); font-weight: 600; margin-left: 1px; }
</style>
