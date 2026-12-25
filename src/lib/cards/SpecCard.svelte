<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import { mountCutaway, type CutawayHandle } from '../viz/transformerCutaway'
  import type { SpecResult } from '../data/rfqPresets'

  let { spec }: { spec: SpecResult } = $props()
  let canvasEl: HTMLDivElement

  // spec이 바뀌면 앞 단면도를 지우고 다시 그린다. 늦게 준비된 옛 그림은 받자마자 지운다
  $effect(() => {
    let current = true
    let handle: CutawayHandle | null = null
    mountCutaway(canvasEl, spec, prefersReducedMotion.current).then(h => {
      if (current) handle = h
      else h.destroy()
    })
    return () => { current = false; handle?.destroy() }
  })
</script>

<div class="card viz-card">
  <div class="hd"><h2><span class="no">01</span> 설계사양 <span class="note mono">샘플</span></h2></div>
  <div class="body">
    <figure>
      <!-- 값이 없는 그림이라 이름은 아래 설명으로 충분하다 -->
      <div class="cut" aria-hidden="true" bind:this={canvasEl}></div>
      <figcaption>몰드 변압기 단면 · 통전 개념도(예시)</figcaption>
    </figure>
    <div class="specs">
      {#each spec.items as it}
        <div class="row"><span class="k">{it.label}</span><span class="v mono">{it.value}</span></div>
      {/each}
      <div class="opts">
        {#each spec.options as o}<span class="badge">{o}</span>{/each}
      </div>
    </div>
  </div>
</div>

<style>
  .card { overflow: hidden; container-type: inline-size; }
  .body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; padding: 18px; }
  figure { margin: 0; }
  .cut { height: 244px; border-radius: 10px; overflow: hidden; }
  figcaption { margin-top: 8px; font-size: 12px; color: var(--text-dim); text-align: center; }
  .specs { display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; justify-content: space-between; font-size: 13px;
    padding: 6px 0; border-bottom: 1px dashed var(--panel-line); }
  .k { color: var(--text-dim); } .v { color: var(--text); }
  .opts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .badge { font-size: 12px; color: var(--cyan); border: 1px solid var(--cyan-dim);
    background: rgba(34,211,238,0.08); padding: 3px 9px; border-radius: 999px; }

  /* 휴대폰 폭: 그림 아래에 사양을 놓는다 */
  @container (max-width: 400px) { .body { grid-template-columns: minmax(0, 1fr); } }
</style>
