<script lang="ts">
  import { onMount, onDestroy } from 'svelte'

  let latency = $state(142)
  let timer: ReturnType<typeof setInterval> | null = null

  onMount(() => {
    timer = setInterval(() => {
      // 138~149ms 사이 미세 흔들림 (시스템 지연 메타지표 — 정직한 라이브감)
      latency = 138 + Math.round(Math.abs(Math.sin(latency * 7.3 + Date.now() / 700)) * 11)
    }, 1400)
  })
  onDestroy(() => { if (timer) clearInterval(timer) })
</script>

<header>
  <div class="brand">
    <span class="logo">DH</span>
    <span class="title">InstantQuote</span>
    <span class="tag mono">AI 견적 엔진</span>
  </div>
  <div class="right">
    <span class="telemetry mono">
      <span class="dot"></span>추론 엔진 정상 · 응답 {latency}ms
    </span>
    <span class="demo mono">● DEMO · 표시 데이터는 샘플</span>
  </div>
</header>

<style>
  header { display: flex; justify-content: space-between; align-items: center;
    padding: 18px 28px; border-bottom: 1px solid var(--panel-line); }
  .brand { display: flex; align-items: baseline; gap: 10px; }
  .logo { font-weight: 800; font-size: 22px; color: var(--cyan);
    letter-spacing: 0.04em; }
  .title { font-weight: 700; font-size: 20px; letter-spacing: -0.01em; }
  .tag { font-size: 12px; color: var(--text-dim); }
  .right { display: flex; align-items: center; gap: 14px; }
  .telemetry { font-size: 11px; color: var(--text-dim); display: flex;
    align-items: center; gap: 7px; }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--emerald);
    box-shadow: 0 0 8px var(--emerald); animation: pulse 2s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: 0.4; } }
  .demo { font-size: 12px; color: var(--amber); padding: 5px 12px;
    border: 1px solid rgba(245,158,11,0.3); border-radius: 999px;
    background: rgba(245,158,11,0.06); }
</style>
