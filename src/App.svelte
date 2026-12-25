<script lang="ts">
  import Header from './lib/Header.svelte'
  import RfqBar from './lib/RfqBar.svelte'
  import { RFQ_PRESETS } from './lib/data/rfqPresets'

  // 그림 카드(PixiJS/ECharts)는 용량이 커서 따로 나눠 받는다 → 첫 화면은 이를 기다리지 않는다
  const SpecCard = import('./lib/cards/SpecCard.svelte').then(m => m.default)
  const BomCard = import('./lib/cards/BomCard.svelte').then(m => m.default)
  const QuoteCard = import('./lib/cards/QuoteCard.svelte').then(m => m.default)
  const LeadtimeCard = import('./lib/cards/LeadtimeCard.svelte').then(m => m.default)

  let selectedKey = $state<string | null>(null)
  let opened = $state(false)   // 한 번 열면 계속 열어 둔다 → 다른 예시를 고르면 카드 값만 바로 바뀐다
  const preset = $derived(RFQ_PRESETS.find(p => p.key === selectedKey) ?? null)
</script>

<Header />
<main class="shell">
  <p class="notice">미리 적어 둔 예시 세 건(샘플 값)을 보여 주는 화면입니다. 준비된 예시이며 AI를 부르지 않습니다.</p>
  <RfqBar bind:selectedKey onShow={() => { opened = true }} />
  {#if preset && opened}
    <div class="grid">
      <div class="slot">{#await SpecCard then Card}<Card spec={preset.spec} />{/await}</div>
      <div class="slot">{#await BomCard then Card}<Card bom={preset.bom} />{/await}</div>
      <div class="slot">{#await QuoteCard then Card}<Card quote={preset.quote} />{/await}</div>
      <div class="slot">{#await LeadtimeCard then Card}<Card leadtime={preset.leadtime} />{/await}</div>
    </div>
  {:else}
    <section class="hero">
      <h2>요청 사양 한 줄에서 <span class="accent">설계·자재·견적·납기</span>까지, 한 화면으로 봅니다</h2>
      <p>견적 요청(RFQ) 세 건 가운데 하나를 고르고 ‘예시 보기’를 누르면 사양, 자재 구성(BOM), 견적 범위, 납기를 비교할 수 있습니다. 견적 계산식은 샘플입니다.</p>
    </section>
  {/if}
</main>

<style>
  .shell { max-width: 1320px; margin: 0 auto; }
  .notice { margin: 16px 28px 0; padding: 10px 14px; font-size: 13px; line-height: 1.6;
    word-break: keep-all; border: 1px solid rgba(245,158,11,0.3); border-radius: 10px;
    background: rgba(245,158,11,0.06); }
  .grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr;
    gap: 16px; padding: 8px 28px 48px; }
  /* 카드는 0.15초 간격으로 나타난다. 등장 효과일 뿐 계산을 기다리는 시간이 아니다 */
  /* slot을 flex로 → 자식 카드가 셀 높이를 100% 채움(같은 행 카드 높이 통일) */
  .slot { display: flex; animation: appear .5s cubic-bezier(.2,.8,.2,1) backwards; }
  .slot:nth-child(2) { animation-delay: .15s; }
  .slot:nth-child(3) { animation-delay: .3s; }
  .slot:nth-child(4) { animation-delay: .45s; }
  @keyframes appear { from { opacity: 0; transform: translateY(16px) scale(.98); } }
  .slot > :global(.card) { width: 100%; }
  .hero { padding: 64px 28px 80px; text-align: center; word-break: keep-all; }
  .hero h2 { font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.4; }
  .hero .accent { color: var(--cyan); }
  .hero p { color: var(--text-dim); margin: 14px auto 0; max-width: 720px; font-size: 15px; line-height: 1.7; }
  /* 한 줄로 놓일 때는 카드마다 제 높이를 쓴다 */
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; grid-auto-rows: auto; } }
</style>
