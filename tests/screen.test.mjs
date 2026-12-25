// 브라우저 없이 화면을 HTML로 그려, 보이는 말과 접근성 속성을 확인한다
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { NOTICE, ROOT, read } from './texts.mjs'

let vite, cacheDir, draw, presets, man, won

before(async () => {
  cacheDir = mkdtempSync(join(tmpdir(), 'dh-instantquote-vite-'))   // 개발 서버가 쓰는 캐시를 건드리지 않는다
  vite = await createServer({
    root: ROOT, cacheDir, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const { render } = await vite.ssrLoadModule('svelte/server')
  presets = (await vite.ssrLoadModule('/src/lib/data/rfqPresets.ts')).RFQ_PRESETS
  ;({ man, won } = await vite.ssrLoadModule('/src/lib/format.ts'))
  draw = async (path, props) => {
    const { default: component } = await vite.ssrLoadModule(path)
    const html = render(component, { props }).body.replace(/<!--.*?-->/gs, '')
    // 붙여 쓴 글자까지 보이는 그대로 견줄 때는 joined를 쓴다
    return { html, joined: html.replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' '), text: html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() }
  }
})

after(async () => {
  await vite?.close()
  rmSync(cacheDir, { recursive: true, force: true })
})

test('첫 화면에 안내문, 샘플 표시, 링크 두 개가 있다', async () => {
  const { html, text } = await draw('/src/App.svelte', {})
  assert.ok(text.includes(NOTICE))
  assert.ok(text.includes('견적 예시 화면'))
  assert.ok(text.includes('예시 화면 · 모든 값은 샘플'))
  assert.match(html, /<a href="https:\/\/technoetic\.github\.io\/ax-portfolio\/#sdhis"[^>]*>포트폴리오 설명<\/a>/)
  assert.match(html, /<a href="https:\/\/github\.com\/Technoetic\/dh-instantquote"[^>]*>소스<\/a>/)
})

test('첫 화면에 첫 예시가 열려 있다: 요청 한 줄이 다 보이고 카드 네 장의 자리가 있다', async () => {
  const { html, text } = await draw('/src/App.svelte', {})
  const title = html.match(/<h2 id="([^"]+)"[^>]*>예시 보기<\/h2>/)
  assert.ok(title, "'예시 보기' 제목이 없다")
  assert.match(html, new RegExp(`role="group" aria-labelledby="${title[1]}"`))
  const pressed = [...html.matchAll(/<button type="button"[^>]* aria-pressed="(true|false)"[^>]*><span[^>]*>([^<]+)</g)]
  assert.deepEqual(pressed.map(([, on, chip]) => [chip, on]), [['데이터센터', 'true'], ['지하주차장', 'false'], ['해상용', 'false']])
  assert.equal(html.match(/<button/g).length, presets.length)   // 예시 단추 말고 더 눌러야 할 단추가 없다
  assert.ok(!html.includes('disabled'))
  assert.ok(text.includes(`고른 견적 요청: ${presets[0].rfqLine}`), text)
  assert.equal(html.match(/<div class="slot[ "]/g)?.length, 4)
})

test('예시를 고르면 그 자리에서 바뀌고 화면 낭독기에 알린다. 처음에는 알리지 않는다', async () => {
  const { html } = await draw('/src/App.svelte', {})
  assert.match(html, /<p class="sr-only[^"]*" role="status" aria-live="polite"><\/p>/)

  const { createChooser } = await vite.ssrLoadModule('/src/lib/chooser.svelte.ts')
  const chooser = createChooser()
  assert.deepEqual([chooser.preset.key, chooser.message], ['datacenter', ''])
  chooser.choose('datacenter')
  assert.equal(chooser.message, '')   // 이미 열린 예시를 눌러도 말하지 않는다
  chooser.choose('parking')
  assert.deepEqual([chooser.preset.key, chooser.message], ['parking', '지하주차장 예시를 보여 줍니다'])
  chooser.choose('marine')
  assert.deepEqual([chooser.preset.key, chooser.message], ['marine', '해상용 예시를 보여 줍니다'])

  // 단추 한 번으로 이 함수까지 이어진다
  assert.match(read('src/lib/RfqBar.svelte'), /onclick=\{\(\) => onChoose\(p\.key\)\}/)
  const app = read('src/App.svelte')
  assert.match(app, /onChoose=\{chooser\.choose\}/)

  // 고른 예시가 요청 한 줄, 카드 네 장, 알림까지 이어진다. $derived가 빠지면 눌러도 화면이 그대로다
  assert.match(app, /const preset = \$derived\(chooser\.preset\)/)
  assert.match(app, /<RfqBar \{preset\} /)
  assert.match(app, /aria-live="polite">\{chooser\.message\}</)
  for (const [name, prop] of [['Spec', 'spec'], ['Bom', 'bom'], ['Quote', 'quote'], ['Leadtime', 'leadtime']]) {
    assert.match(app, new RegExp(`\\{#await ${name}Card\\}.*<Card ${prop}=\\{preset\\.${prop}\\} />`))
  }
})

test('카드를 받는 동안과 받지 못했을 때 빈자리 대신 말로 알린다', async () => {
  const { text } = await draw('/src/App.svelte', {})
  assert.equal(text.split('카드를 불러오는 중입니다.').length - 1, 4)
  const app = read('src/App.svelte')
  assert.ok(app.includes('카드를 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.'))
  assert.equal(app.split('{:catch}{@render failed()}{/await}').length - 1, 4)
})

test('페이지 이름은 h1 하나, 예시 고르기와 카드 네 장의 제목은 h2다', async () => {
  const headings = (html) => [...html.matchAll(/<(h[1-6])[^>]*>(.*?)<\/\1>/gs)]
    .map(([, tag, inner]) => `${tag} ${inner.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}`)
  const { spec, bom, quote, leadtime } = presets[0]
  assert.deepEqual(headings((await draw('/src/App.svelte', {})).html), ['h1 DH InstantQuote 견적 예시 화면', 'h2 예시 보기'])
  assert.deepEqual(headings((await draw('/src/lib/cards/SpecCard.svelte', { spec })).html), ['h2 01 설계사양 샘플'])
  assert.deepEqual(headings((await draw('/src/lib/cards/BomCard.svelte', { bom })).html), ['h2 02 자재 구성(BOM) 비중(%) · 샘플'])
  assert.deepEqual(headings((await draw('/src/lib/cards/QuoteCard.svelte', { quote })).html), ['h2 03 견적 샘플'])
  assert.deepEqual(headings((await draw('/src/lib/cards/LeadtimeCard.svelte', { leadtime })).html), ['h2 04 납기 시나리오 샘플'])
})

test('카드 네 장의 금액, 비중, 납기에 샘플 표시가 붙는다', async () => {
  for (const { spec, bom, quote, leadtime } of presets) {
    const specCard = await draw('/src/lib/cards/SpecCard.svelte', { spec })
    assert.ok(specCard.text.startsWith('01 설계사양 샘플 '), specCard.text)

    const bomCard = await draw('/src/lib/cards/BomCard.svelte', { bom })
    assert.ok(bomCard.text.startsWith('02 자재 구성(BOM) 비중(%) · 샘플'), bomCard.text)

    const quoteCard = await draw('/src/lib/cards/QuoteCard.svelte', { quote })
    assert.ok(quoteCard.text.startsWith('03 견적 샘플 '), quoteCard.text)
    for (const words of [
      '견적 범위 · 샘플',
      '마진율 · 샘플',
      `원가 구성 · 샘플 계산식 합계 ${won((quote.low + quote.high) / 2)}`,
      '구리 지수 100 (기준)',
      '구리 지수에 따라 다시 계산',
      '샘플 계산식입니다. 실제 견적이나 원가 판단에 쓰지 마세요.',
    ]) assert.ok(quoteCard.text.includes(words), `${words}\n${quoteCard.text}`)
    assert.ok(quoteCard.joined.includes(`${man(quote.low)}~${won(quote.high)}`), quoteCard.joined)

    const leadtimeCard = await draw('/src/lib/cards/LeadtimeCard.svelte', { leadtime })
    assert.ok(leadtimeCard.text.startsWith(`04 납기 시나리오 샘플 표준 ${leadtime.standardWeeks}주 긴급 ${leadtime.rushWeeks}주 `), leadtimeCard.text)
    assert.ok(leadtimeCard.text.endsWith('그림의 일수와 단추의 주 수는 따로 적어 둔 샘플이라 서로 환산되지 않습니다.'), leadtimeCard.text)
  }
})

test('견적 카드의 번호와 제목, 금액의 숫자와 단위가 떨어지지 않게 묶여 있다', async () => {
  for (const { quote } of presets) {
    const { html } = await draw('/src/lib/cards/QuoteCard.svelte', { quote })
    const tags = html.replace(/ class="[^"]*"/g, '').replace(/\u00a0/g, '&nbsp;')
    assert.ok(tags.includes('<div><h2><span>03</span> 견적 <span>샘플</span></h2> <span>구리 지수에 따라 다시 계산</span></div>'), tags)
    assert.ok(tags.includes(`<div><span><span>${man(quote.low)}</span><span>~</span></span><span><span>${man(quote.high)}</span><span>&nbsp;원</span></span></div>`), tags)
  }
})

test('구리 지수 눈금은 실제 자리에 있다: 80은 0%, 100은 33.3%, 140은 100%', async () => {
  const { html } = await draw('/src/lib/cards/QuoteCard.svelte', { quote: presets[0].quote })
  const [, min, max, now] = html.match(/type="range" min="(\d+)" max="(\d+)"[^>]*style="--at:\s*([\d.]+)/)
  assert.deepEqual([min, max, (+now).toFixed(3)], ['80', '140', '0.333'])
  const ticks = [...html.matchAll(/<span style="--at:\s*([\d.]+)"[^>]*>(\d+)<\/span>/g)]
  assert.deepEqual(ticks.map(([, at, label]) => [label, (+at).toFixed(3)]), [['80', '0.000'], ['100', '0.333'], ['140', '1.000']])

  // 눈금과 채운 막대는 손잡이 폭까지 넣은 같은 식으로 놓인다
  const css = read('src/lib/cards/QuoteCard.svelte')
  const place = 'calc(var(--thumb) / 2 + var(--at) * (100% - var(--thumb)))'
  assert.ok(css.includes(`left: ${place}`) && css.includes(`--fill: ${place}`))
  assert.equal(css.match(/-thumb \{[^}]*width: var\(--thumb\);/g)?.length, 2)
})

test('그림마다 이름이 있고, 그림 속 값이 모두 글로도 있다', async () => {
  // 캔버스가 들어갈 자리는 이름 붙은 그림 안에 있고 낭독에서 빠진다
  const named = /<div class="[^"]*" role="img" aria-label="([^"]+)"><div class="canvas[^"]*" aria-hidden="true"><\/div><\/div>/
  const cells = (html) => [...html.matchAll(/<tr>(.*?)<\/tr>/gs)]
    .map(([, row]) => [...row.matchAll(/<t[hd][^>]*>([^<]*)</g)].map(([, cell]) => cell))

  for (const { spec, bom, quote, leadtime } of presets) {
    assert.match((await draw('/src/lib/cards/SpecCard.svelte', { spec })).html, /<div class="cut[^"]*" aria-hidden="true"><\/div>/)

    const bomCard = (await draw('/src/lib/cards/BomCard.svelte', { bom })).html
    assert.match(bomCard.match(named)?.[1] ?? '', /자재 비중/)
    assert.deepEqual(cells(bomCard).slice(1), bom.map((node) => [node.name, `${node.value}%`]))

    const leadtimeCard = (await draw('/src/lib/cards/LeadtimeCard.svelte', { leadtime })).html
    assert.match(leadtimeCard.match(named)?.[1] ?? '', /표준 납기/)
    assert.deepEqual(cells(leadtimeCard).slice(1), leadtime.standard.map((s) =>
      [s.name, `${s.start + 1}일째`, `${s.start + s.days}일째`, `${s.days}일`]))

    const quoteCard = await draw('/src/lib/cards/QuoteCard.svelte', { quote })
    assert.match(quoteCard.html.match(named)?.[1] ?? '', new RegExp(`마진율 게이지: ${quote.marginPct.toFixed(1)}%`))
    assert.match(quoteCard.html, /<div class="cost-bar[^"]*" role="img" aria-label="[^"]+"/)
    const list = quoteCard.html.match(/<ul class="cost-legend[^"]*" aria-label="[^"]+">(.*?)<\/ul>/s)[1]
    assert.equal(list.match(/<li/g).length, 4)
    for (const name of ['재료비', '가공비', '관리비', '이익']) assert.match(list.replace(/<[^>]*>/g, ''), new RegExp(`${name}\\s+[\\d,]+만 원`))
  }
})

test('구리 지수 슬라이더에 이름이 있고, 납기 단추는 눌림 상태를 알린다', async () => {
  const { quote, leadtime } = presets[0]
  const quoteCard = await draw('/src/lib/cards/QuoteCard.svelte', { quote })
  const slider = quoteCard.html.match(/<input id="([^"]+)" type="range"/)
  assert.ok(slider, '슬라이더가 없다')
  assert.match(quoteCard.html, new RegExp(`<label for="${slider[1]}"[^>]*>구리 지수</label>`))

  const leadtimeCard = await draw('/src/lib/cards/LeadtimeCard.svelte', { leadtime })
  assert.match(leadtimeCard.html, /role="group" aria-label="납기 방식"/)
  assert.match(leadtimeCard.html, /<button type="button"[^>]* aria-pressed="true"[^>]*>표준/)
  assert.match(leadtimeCard.html, /<button type="button"[^>]* aria-pressed="false"[^>]*>긴급/)

  // 긴급을 누르면 그림과 표가 같은 공정 값으로 함께 바뀐다
  const card = read('src/lib/cards/LeadtimeCard.svelte')
  assert.match(card, /const stages = \$derived\(mode === 'standard' \? leadtime\.standard : leadtime\.rush\)/)
  assert.match(card, /leadtimeOption\(stages, mode, /)
  assert.match(card, /\{#each stages as s\}/)
})
