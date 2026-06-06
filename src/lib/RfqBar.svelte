<script lang="ts">
  import { RFQ_PRESETS, type RfqPreset } from './data/rfqPresets'

  let { selectedKey = $bindable(null), onAnalyze, analyzing = false }:
    { selectedKey: string | null; onAnalyze: () => void; analyzing?: boolean } = $props()

  let typed = $state('')
  let typing = $state(false)

  function selectPreset(p: RfqPreset) {
    selectedKey = p.key
    typed = ''
    typing = true
    const full = p.rfqLine
    let i = 0
    const id = setInterval(() => {
      i++
      typed = full.slice(0, i)
      if (i >= full.length) { clearInterval(id); typing = false }
    }, 22)
  }
</script>

<section class="rfq">
  <div class="label mono">예시 RFQ — 클릭하면 분석합니다</div>
  <div class="cards">
    {#each RFQ_PRESETS as p}
      <button class="card" class:active={selectedKey === p.key} onclick={() => selectPreset(p)}>
        <span class="chip">{p.chip}</span>
        <span class="sub">{p.subtitle}</span>
      </button>
    {/each}
  </div>

  <div class="bar">
    <span class="prompt mono">&gt;</span>
    <span class="line mono">{typed}<span class="caret" class:on={typing}>▋</span></span>
    <button class="analyze" disabled={!selectedKey || typing} onclick={onAnalyze}>
      AI 분석 ▶
    </button>
  </div>
  {#if analyzing}
    <div class="progress"><div class="bar-fill"></div></div>
  {/if}
</section>

<style>
  .rfq { padding: 24px 28px; }
  .progress { margin-top: 12px; height: 3px; border-radius: 3px;
    background: rgba(34,211,238,0.10); overflow: hidden; }
  .bar-fill { height: 100%; width: 40%; border-radius: 3px;
    background: linear-gradient(90deg, transparent, var(--cyan), transparent);
    box-shadow: 0 0 10px var(--cyan);
    animation: indeterminate 1.1s ease-in-out infinite; }
  @keyframes indeterminate {
    0% { transform: translateX(-120%); }
    100% { transform: translateX(320%); }
  }
  .label { font-size: 12px; color: var(--text-dim); margin-bottom: 12px; }
  .cards { display: flex; gap: 12px; flex-wrap: wrap; }
  .card { flex: 1; min-width: 200px; text-align: left; cursor: pointer;
    background: var(--panel); border: 1px solid var(--panel-line);
    border-radius: 12px; padding: 16px 18px; color: var(--text);
    transition: border-color .18s, transform .12s, box-shadow .18s;
    display: flex; flex-direction: column; gap: 6px; }
  .card:hover { border-color: var(--cyan-dim); transform: translateY(-2px); }
  .card.active { border-color: var(--cyan);
    box-shadow: 0 0 0 1px var(--cyan), 0 8px 30px rgba(34,211,238,0.15); }
  .chip { font-weight: 700; font-size: 16px; }
  .sub { font-size: 12px; color: var(--text-dim); }
  .bar { display: flex; align-items: center; gap: 10px; margin-top: 18px;
    background: #0A1019; border: 1px solid var(--panel-line);
    border-radius: 10px; padding: 14px 16px; }
  .prompt { color: var(--cyan); }
  .line { flex: 1; font-size: 14px; color: var(--text); min-height: 20px; }
  .caret { opacity: 0; color: var(--cyan); }
  .caret.on { animation: blink .9s step-end infinite; opacity: 1; }
  @keyframes blink { 50% { opacity: 0; } }
  .analyze { background: var(--cyan); color: #04222B; font-weight: 700;
    border: none; border-radius: 8px; padding: 10px 18px; cursor: pointer;
    font-size: 14px; transition: opacity .15s, filter .15s; }
  .analyze:hover:not(:disabled) { filter: brightness(1.08); }
  .analyze:disabled { opacity: .35; cursor: not-allowed; }
</style>
