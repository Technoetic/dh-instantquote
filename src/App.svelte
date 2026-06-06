<script lang="ts">
  import Header from './lib/Header.svelte'
  import RfqBar from './lib/RfqBar.svelte'
  import { RFQ_PRESETS } from './lib/data/rfqPresets'

  // 무거운 viz 카드(PixiJS/ECharts)는 분석 클릭 후 동적 로드 → 첫 화면(히어로)은 즉시 표시
  const SpecCard = import('./lib/cards/SpecCard.svelte').then(m => m.default)
  const BomCard = import('./lib/cards/BomCard.svelte').then(m => m.default)
  const QuoteCard = import('./lib/cards/QuoteCard.svelte').then(m => m.default)
  const LeadtimeCard = import('./lib/cards/LeadtimeCard.svelte').then(m => m.default)

  let selectedKey = $state<string | null>(null)
  let visibleCount = $state(0)
  let analyzed = $state(false)   // 한 번이라도 분석 완료 → grid 유지(카드 언마운트 방지)
  let analyzing = $state(false)
  let timer: ReturnType<typeof setInterval> | null = null
  const preset = $derived(RFQ_PRESETS.find(p => p.key === selectedKey) ?? null)

  function onAnalyze() {
    analyzing = true
    visibleCount = 0          // 등장 애니메이션 재생용(카드 컴포넌트는 grid 유지로 안 사라짐)
    if (timer) clearInterval(timer)
    // "AI 분석 중" 연출 후 카드 스트리밍 시작
    setTimeout(() => {
      analyzing = false
      analyzed = true
      timer = setInterval(() => {
        visibleCount++
        if (visibleCount >= 4 && timer) clearInterval(timer)
      }, 450)
    }, 900)
  }
</script>

<Header />
<main class="shell">
  <RfqBar bind:selectedKey {onAnalyze} {analyzing} />
  {#if preset && (analyzed || visibleCount > 0)}
    <div class="grid">
      <div class="slot" class:show={visibleCount >= 1}>{#await SpecCard then Card}<Card spec={preset.spec} />{/await}</div>
      <div class="slot" class:show={visibleCount >= 2}>{#await BomCard then Card}<Card bom={preset.bom} />{/await}</div>
      <div class="slot" class:show={visibleCount >= 3}>{#await QuoteCard then Card}<Card quote={preset.quote} />{/await}</div>
      <div class="slot" class:show={visibleCount >= 4}>{#await LeadtimeCard then Card}<Card leadtime={preset.leadtime} />{/await}</div>
    </div>
  {:else}
    <section class="hero">
      <h2>RFQ 한 줄이면, <span class="accent">설계·BOM·견적·납기</span>가 한 화면에.</h2>
      <p>위 예시 RFQ를 눌러보세요. AI가 60초 안에 견적 시나리오를 풀어냅니다.</p>
    </section>
  {/if}
</main>

<style>
  .shell { max-width: 1320px; margin: 0 auto; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr;
    gap: 16px; padding: 8px 28px 48px; }
  /* 카드는 항상 마운트(WebGL 컨텍스트 보존) — .show로 등장 애니메이션만 토글 */
  /* slot을 flex로 → 자식 카드가 셀 높이를 100% 채움(같은 행 카드 높이 통일) */
  .slot { display: flex; opacity: 0; transform: translateY(16px) scale(.98);
    transition: opacity .5s cubic-bezier(.2,.8,.2,1), transform .5s cubic-bezier(.2,.8,.2,1);
    pointer-events: none; }
  .slot.show { opacity: 1; transform: none; pointer-events: auto; }
  .slot > :global(.card) { width: 100%; }
  .hero { padding: 64px 28px 80px; text-align: center; }
  .hero h2 { font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.4; }
  .hero .accent { color: var(--cyan); }
  .hero p { color: var(--text-dim); margin-top: 14px; font-size: 15px; }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
