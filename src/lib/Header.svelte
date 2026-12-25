<script lang="ts">
  const PORTFOLIO = 'https://technoetic.github.io/ax-portfolio/#sdhis'
  const SOURCE = 'https://github.com/Technoetic/dh-instantquote'
</script>

<header>
  <h1 class="brand">
    <span class="logo">DH</span>
    <span class="title">InstantQuote</span>
    <span class="tag mono">견적 예시 화면</span>
  </h1>
  <div class="right">
    <span class="sample mono">예시 화면 · 모든 값은 샘플</span>
    <a href={PORTFOLIO}>포트폴리오 설명</a>
    <a href={SOURCE}>소스</a>
  </div>
</header>

<style>
  header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
    gap: 10px 20px; padding: 18px var(--side); border-bottom: 1px solid var(--panel-line); }
  .brand { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; font-size: 16px; font-weight: 400; }
  .logo { font-weight: 800; font-size: 22px; color: var(--cyan);
    letter-spacing: 0.04em; }
  .title { font-weight: 700; font-size: 20px; letter-spacing: -0.01em; }
  .tag { font-size: 12px; color: var(--text-dim); }
  .right { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
  .sample { font-size: 12px; color: var(--amber); padding: 5px 12px;
    border: 1px solid rgba(245,158,11,0.3); border-radius: 999px;
    background: rgba(245,158,11,0.06); }
  a { font-size: 12px; color: var(--text-dim); text-underline-offset: 3px; }
  a:hover { color: var(--cyan); }
</style>
