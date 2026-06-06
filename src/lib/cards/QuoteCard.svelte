<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { mountGauge, type GaugeHandle } from '../viz/marginGauge'
  import { adjustMargin, adjustQuote, costBreakdown, type QuoteResult, type CostStep } from '../data/rfqPresets'

  let { quote }: { quote: QuoteResult } = $props()
  let gaugeEl: HTMLDivElement
  let gauge = $state<GaugeHandle | null>(null)
  let copperIdx = $state(100)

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
  const won = (v: number) => (v / 100).toLocaleString('ko-KR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })

  $effect(() => {
    const m = margin
    const g = gauge
    g?.update(m)
  })
  onMount(async () => { gauge = await mountGauge(gaugeEl) })
  let raf = 0
  onDestroy(() => { cancelAnimationFrame(raf); gauge?.destroy() })

  // 첫 등장 시 1회 카운트업 (슬라이더 조작 시엔 즉시 반영)
  let counted = $state(false)
  let displayLow = $state(0)
  let displayHigh = $state(0)
  onMount(() => {
    const t0 = performance.now()
    const dur = 750
    const ease = (t: number) => 1 - Math.pow(2, -10 * t)
    const tgtL = range[0], tgtH = range[1]
    const step = () => {
      const p = Math.min(1, (performance.now() - t0) / dur)
      displayLow = tgtL * ease(p)
      displayHigh = tgtH * ease(p)
      if (p < 1) raf = requestAnimationFrame(step)
      else counted = true
    }
    raf = requestAnimationFrame(step)
  })
  $effect(() => { if (counted) { displayLow = range[0]; displayHigh = range[1] } })
</script>

<div class="card viz-card card--anchor">
  <div class="hd"><span class="no">03</span> 견적 레인지 <span class="note mono">구리 시세 연동</span></div>
  <div class="body">
    <div class="left">
      <!-- 단일 KPI: 견적 금액이 화면의 주인공 -->
      <div class="kpi-label mono">예상 견적</div>
      <div class="kpi">
        <span class="cur">₩</span><span class="amt mono">{won(displayLow)}</span><span class="unit">백만</span>
        <span class="tilde">~</span>
        <span class="cur">₩</span><span class="amt mono">{won(displayHigh)}</span><span class="unit">백만</span>
      </div>
      <div class="sliderbox">
        <div class="slabel">
          <span>구리 시세</span>
          <span class="mono" class:hi={copperIdx>100} class:lo={copperIdx<100}>
            {copperIdx} {copperIdx===100?'(현재)':copperIdx>100?'▲':'▼'}
          </span>
        </div>
        <input type="range" min="80" max="140" bind:value={copperIdx} />
        <div class="ticks mono"><span>80</span><span>100</span><span>140</span></div>
      </div>
      <p class="hint">사내 원가표 연동 시 정밀 견적으로 확정됩니다 (현재 샘플 모델)</p>
    </div>
    <div class="right">
      <div class="gauge" bind:this={gaugeEl}></div>
      <div class="gauge-cap mono">예상 마진율</div>
    </div>
  </div>

  <!-- 원가 산출 분해 — 재료비→가공비→관리비→이익 = 견적 (구리 시세 연동) -->
  <div class="cost">
    <div class="cost-hd">
      <span class="cost-title mono">원가 산출 분해</span>
      <span class="cost-total mono">합계 ₩{won(cost.total)}백만</span>
    </div>
    <div class="cost-bar">
      {#each cost.steps as s, i}
        {#if stepPct[i] > 0}
          <div class="seg" style="width:{stepPct[i]}%; background:{STEP_COLOR[s.kind]}"
               title="{s.name}: ₩{won(s.value)}백만"></div>
        {/if}
      {/each}
    </div>
    <div class="cost-legend">
      {#each cost.steps as s}
        <span class="lg">
          <i style="background:{STEP_COLOR[s.kind]}"></i>{s.name}
          <b class="mono">₩{won(s.value)}</b>
        </span>
      {/each}
    </div>
  </div>
</div>

<style>
  /* 앵커 카드 — 4카드 중 유일하게 시각 차등 */
  .card { position: relative; background: var(--panel);
    border: 1px solid var(--panel-line); border-radius: 14px; }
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
  .hd { padding: 14px 18px; border-bottom: 1px solid var(--panel-line); font-weight: 600; }
  .no { color: var(--cyan); font-family: var(--mono); margin-right: 6px; }
  .note { font-size: 11px; color: var(--text-dim); margin-left: 6px; }
  .body { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; padding: 16px 18px 10px;
    align-items: center; }

  /* KPI — 화면 단일 주인공 */
  .kpi-label { font-size: 11px; color: var(--text-dim); letter-spacing: 0.04em; margin-bottom: 6px; }
  .kpi { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px; line-height: 1.1; }
  .kpi .amt { font-size: 40px; font-weight: 700; color: #F2F8FD; letter-spacing: -0.01em; }
  .kpi .cur { font-size: 18px; font-weight: 600; color: var(--text-dim); margin-right: 1px; }
  .kpi .unit { font-size: 15px; color: var(--text-dim); margin-left: 1px; }
  .kpi .tilde { font-size: 22px; color: var(--text-dim); margin: 0 6px; }

  .sliderbox { margin-top: 18px; }
  .slabel { display: flex; justify-content: space-between; font-size: 12px;
    color: var(--text-dim); margin-bottom: 8px; }
  .slabel .hi { color: var(--red); } .slabel .lo { color: var(--emerald); }
  input[type=range] { width: 100%; accent-color: var(--cyan); }
  .ticks { display: flex; justify-content: space-between; font-size: 10px;
    color: var(--text-dim); margin-top: 4px; }
  .hint { font-size: 11px; color: var(--text-dim); margin-top: 12px; }

  .right { display: flex; flex-direction: column; align-items: center; }
  .gauge { height: 150px; width: 100%; }
  .gauge-cap { font-size: 11px; color: var(--text-dim); margin-top: -8px; }

  /* 원가 산출 분해 */
  .cost { padding: 0 18px 16px; margin-top: auto; }
  .cost-hd { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 7px; }
  .cost-title { font-size: 11px; color: var(--text-dim); letter-spacing: 0.03em; }
  .cost-total { font-size: 12px; color: var(--text); }
  .cost-bar { display: flex; height: 14px; border-radius: 7px; overflow: hidden;
    background: #0A1019; border: 1px solid var(--panel-line); }
  .seg { height: 100%; transition: width .35s cubic-bezier(.2,.8,.2,1); }
  .seg:not(:last-child) { border-right: 1px solid rgba(11,18,32,0.5); }
  .cost-legend { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
  .lg { display: flex; align-items: center; gap: 5px; font-size: 11px; color: var(--text-dim); }
  .lg i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
  .lg b { color: var(--text); font-weight: 600; margin-left: 1px; }
</style>
