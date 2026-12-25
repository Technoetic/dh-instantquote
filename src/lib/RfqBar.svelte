<script lang="ts">
  import { onDestroy } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { RFQ_PRESETS, type RfqPreset } from './data/rfqPresets'
  import { createTyper } from './typer'

  let { selectedKey = $bindable(null), onShow }:
    { selectedKey: string | null; onShow: () => void } = $props()

  let typed = $state('')
  let typing = $state(false)
  const typer = createTyper((text, on) => { typed = text; typing = on })
  onDestroy(typer.stop)

  function selectPreset(p: RfqPreset) {
    if (p.key === selectedKey) return   // 같은 예시를 두 번 눌러도 다시 시작하지 않는다
    selectedKey = p.key
    typer.start(p.rfqLine, prefersReducedMotion.current)
  }

  function showExample() {
    typer.finish()                      // 타이핑이 끝나기를 기다리지 않는다
    onShow()
  }
</script>

<section class="rfq">
  <div class="label mono" id="rfq-label">예시 견적 요청(RFQ) 가운데 하나를 고르세요</div>
  <div class="cards" role="group" aria-labelledby="rfq-label">
    {#each RFQ_PRESETS as p (p.key)}
      <button type="button" class="card" class:active={selectedKey === p.key}
        aria-pressed={selectedKey === p.key} onclick={() => selectPreset(p)}>
        <span class="chip">{p.chip}</span>
        <span class="sub">{p.subtitle}</span>
      </button>
    {/each}
  </div>

  <div class="bar">
    <span class="prompt mono" aria-hidden="true">&gt;</span>
    {#if selectedKey}
      <span class="line mono">{typed}<span class="caret" class:on={typing} aria-hidden="true">▋</span></span>
    {:else}
      <span class="line empty">고른 요청이 여기에 나옵니다</span>
    {/if}
    <button type="button" class="view" disabled={!selectedKey} onclick={showExample}>예시 보기 ▶</button>
  </div>
</section>

<style>
  .rfq { padding: 24px 28px; }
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
  .line.empty { color: var(--text-dim); }
  .caret { opacity: 0; color: var(--cyan); }
  .caret.on { animation: blink .9s step-end infinite; opacity: 1; }
  @keyframes blink { 50% { opacity: 0; } }
  .view { background: var(--cyan); color: #04222B; font-weight: 700;
    border: none; border-radius: 8px; padding: 10px 18px; cursor: pointer;
    font-size: 14px; transition: opacity .15s, filter .15s; }
  .view:hover:not(:disabled) { filter: brightness(1.08); }
  .view:disabled { opacity: .35; cursor: not-allowed; }
  /* 좁은 화면: 단추를 다음 줄로 내리고 요청 두 줄 높이를 미리 잡아 화면이 밀리지 않게 한다 */
  @media (max-width: 600px) {
    .bar { flex-wrap: wrap; }
    .line { flex: 1 0 calc(100% - 24px); min-height: 42px; line-height: 21px; }
    .view { flex: 1 0 100%; }
  }
</style>
