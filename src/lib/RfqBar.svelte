<script lang="ts">
  import { RFQ_PRESETS, type RfqPreset } from './data/rfqPresets'

  let { preset, onChoose }: { preset: RfqPreset; onChoose: (key: string) => void } = $props()
</script>

<section class="rfq">
  <h2 id="rfq-title">예시 보기</h2>
  <p class="label" id="rfq-label">견적 요청(RFQ) 세 건 가운데 하나를 고르면 아래 카드 네 장이 바로 바뀝니다.</p>
  <div class="cards" role="group" aria-labelledby="rfq-title" aria-describedby="rfq-label">
    {#each RFQ_PRESETS as p (p.key)}
      <button type="button" class="card" class:active={preset.key === p.key}
        aria-pressed={preset.key === p.key} onclick={() => onChoose(p.key)}>
        <span class="chip">{p.chip}</span>
        <span class="sub">{p.subtitle}</span>
      </button>
    {/each}
  </div>

  <p class="bar">
    <span class="prompt mono" aria-hidden="true">&gt;</span>
    <span class="line mono"><span class="sr-only">고른 견적 요청: </span>{preset.rfqLine}</span>
  </p>
</section>

<style>
  .rfq { padding: 24px var(--side) 16px; }
  h2 { font-size: 18px; font-weight: 700; }
  .label { font-size: 13px; color: var(--text-dim); margin: 4px 0 12px; line-height: 1.6; word-break: keep-all; }
  .cards { display: flex; gap: 12px; flex-wrap: wrap; }
  .card { flex: 1; min-width: 200px; text-align: left; cursor: pointer;
    background: var(--panel); border: 1px solid var(--panel-line);
    border-radius: 12px; padding: 16px 18px; color: var(--text); font-family: inherit;
    transition: border-color .18s, transform .12s, box-shadow .18s;
    display: flex; flex-direction: column; gap: 6px; }
  .card:hover { border-color: var(--cyan-dim); transform: translateY(-2px); }
  .card.active { border-color: var(--cyan);
    box-shadow: 0 0 0 1px var(--cyan), 0 8px 30px rgba(34,211,238,0.15); }
  .chip { font-weight: 700; font-size: 16px; }
  .sub { font-size: 13px; line-height: 1.5; color: var(--text-dim); word-break: keep-all; }
  .bar { display: flex; align-items: baseline; gap: 10px; margin-top: 18px;
    background: #0A1019; border: 1px solid var(--panel-line);
    border-radius: 10px; padding: 14px 16px; }
  .prompt { color: var(--cyan); }
  .line { flex: 1; font-size: 14px; line-height: 21px; color: var(--text); }
  /* 좁은 화면: 요청이 한 줄이든 두 줄이든 같은 높이를 잡아, 예시를 바꿔도 카드가 밀리지 않게 한다 */
  @media (max-width: 600px) { .line { min-height: 42px; } }
</style>
