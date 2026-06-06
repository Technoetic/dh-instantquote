<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { mountCutaway, type CutawayHandle } from '../viz/transformerCutaway'
  import type { SpecResult } from '../data/rfqPresets'

  let { spec }: { spec: SpecResult } = $props()
  let canvasEl: HTMLDivElement
  let handle: CutawayHandle | null = null
  let mounted = $state(false)
  let token = 0

  // spec 변경 시 단면도(WebGL 컨텍스트 1개)를 좁게 destroy→재마운트.
  // 토큰으로 최신 마운트만 유효 처리(async 경쟁 방지). 동시 컨텍스트 1개 초과 방지.
  $effect(() => {
    void spec
    if (!mounted) return
    const my = ++token
    handle?.destroy()
    handle = null
    mountCutaway(canvasEl, spec).then(h => {
      if (my === token) handle = h
      else h.destroy()
    })
  })

  onMount(() => {
    token++
    const my = token
    mountCutaway(canvasEl, spec).then(h => {
      if (my === token) handle = h
      else h.destroy()
    })
    mounted = true
  })
  onDestroy(() => { token++; handle?.destroy() })
</script>

<div class="card viz-card">
  <div class="hd"><span><span class="no">01</span> 설계사양</span></div>
  <div class="body">
    <div class="cut" bind:this={canvasEl}></div>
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
  .card { overflow: hidden; }
  .body { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 18px; }
  .cut { height: 240px; border-radius: 10px; overflow: hidden; }
  .specs { display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; justify-content: space-between; font-size: 13px;
    padding: 6px 0; border-bottom: 1px dashed var(--panel-line); }
  .k { color: var(--text-dim); } .v { color: var(--text); }
  .opts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .badge { font-size: 11px; color: var(--cyan); border: 1px solid var(--cyan-dim);
    background: rgba(34,211,238,0.08); padding: 3px 9px; border-radius: 999px; }
</style>
