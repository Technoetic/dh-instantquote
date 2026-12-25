<script lang="ts">
  import Header from './lib/Header.svelte'
  import RfqBar from './lib/RfqBar.svelte'
  import { createChooser } from './lib/chooser.svelte'

  // 그림 카드(PixiJS/ECharts)는 용량이 커서 따로 나눠 받는다 → 안내문과 예시 고르기는 이를 기다리지 않는다
  const SpecCard = import('./lib/cards/SpecCard.svelte').then(m => m.default)
  const BomCard = import('./lib/cards/BomCard.svelte').then(m => m.default)
  const QuoteCard = import('./lib/cards/QuoteCard.svelte').then(m => m.default)
  const LeadtimeCard = import('./lib/cards/LeadtimeCard.svelte').then(m => m.default)

  // 첫 예시가 열린 채로 시작하고, 다른 예시를 고르면 카드 값만 바로 바뀐다
  const chooser = createChooser()
  const preset = $derived(chooser.preset)
</script>

<Header />
<main class="shell">
  <p class="notice">미리 적어 둔 견적 예시 세 건을 보여 줍니다. 준비된 예시이며 AI를 부르지 않습니다. 견적 화면의 구상을 보여 주려고 2026년 6월에 만든 공개 화면이고, 고객사에 넘긴 시스템이 아닙니다. 금액과 납기는 모두 샘플입니다.</p>
  <RfqBar {preset} onChoose={chooser.choose} />
  <p class="sr-only" role="status" aria-live="polite">{chooser.message}</p>
  <div class="grid">
    {#snippet wait()}<p class="wait">카드를 불러오는 중입니다.</p>{/snippet}
    {#snippet failed()}<p class="wait">카드를 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.</p>{/snippet}
    <div class="slot">{#await SpecCard}{@render wait()}{:then Card}<Card spec={preset.spec} />{:catch}{@render failed()}{/await}</div>
    <div class="slot">{#await BomCard}{@render wait()}{:then Card}<Card bom={preset.bom} />{:catch}{@render failed()}{/await}</div>
    <div class="slot">{#await QuoteCard}{@render wait()}{:then Card}<Card quote={preset.quote} />{:catch}{@render failed()}{/await}</div>
    <div class="slot">{#await LeadtimeCard}{@render wait()}{:then Card}<Card leadtime={preset.leadtime} />{:catch}{@render failed()}{/await}</div>
  </div>
</main>

<style>
  .shell { max-width: 1320px; margin: 0 auto; }
  .notice { margin: 16px var(--side) 0; padding: 10px 14px; font-size: 14px; line-height: 1.6;
    word-break: keep-all; border: 1px solid rgba(245,158,11,0.3); border-radius: 10px;
    background: rgba(245,158,11,0.06); }
  .grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-auto-rows: 1fr;
    gap: 16px; padding: 8px var(--side) 48px; }
  /* 카드는 0.15초 간격으로 나타난다. 등장 효과일 뿐 계산을 기다리는 시간이 아니다 */
  /* slot을 flex로 → 자식 카드가 셀 높이를 100% 채움(같은 행 카드 높이 통일). 카드를 받는 동안에도 자리를 잡아 둔다 */
  .slot { display: flex; min-height: 330px; }
  .slot:nth-child(2) > :global(.card) { animation-delay: .15s; }
  .slot:nth-child(3) > :global(.card) { animation-delay: .3s; }
  .slot:nth-child(4) > :global(.card) { animation-delay: .45s; }
  @keyframes appear { from { opacity: 0; transform: translateY(16px) scale(.98); } }
  .slot > :global(.card) { width: 100%; animation: appear .5s cubic-bezier(.2,.8,.2,1) backwards; }
  /* 느린 회선에서만 보이는 말. 금방 끝나면 깜빡이지 않게 조금 늦게 나타난다 */
  .wait { margin: auto; padding: 18px; font-size: 14px; color: var(--text-dim); text-align: center; word-break: keep-all;
    animation: appear .3s .4s backwards; }
  /* 한 줄로 놓일 때는 카드마다 제 높이를 쓴다 */
  @media (max-width: 900px) { .grid { grid-template-columns: minmax(0, 1fr); grid-auto-rows: auto; } }
</style>
