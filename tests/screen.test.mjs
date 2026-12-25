// 브라우저 없이 화면을 HTML로 그려, 보이는 말과 접근성 속성을 확인한다
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { NOTICE, ROOT } from './texts.mjs'

const million = (v) => (v / 100).toFixed(1)
let vite, cacheDir, draw, presets

before(async () => {
  cacheDir = mkdtempSync(join(tmpdir(), 'dh-instantquote-vite-'))   // 개발 서버가 쓰는 캐시를 건드리지 않는다
  vite = await createServer({
    root: ROOT, cacheDir, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const { render } = await vite.ssrLoadModule('svelte/server')
  presets = (await vite.ssrLoadModule('/src/lib/data/rfqPresets.ts')).RFQ_PRESETS
  draw = async (path, props) => {
    const { default: component } = await vite.ssrLoadModule(path)
    const html = render(component, { props }).body.replace(/<!--.*?-->/gs, '')
    return { html, text: html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() }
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

test('예시는 이름이 붙은 단추 세 개이고, 고르기 전에는 예시 보기를 누를 수 없다', async () => {
  const { html } = await draw('/src/App.svelte', {})
  const label = html.match(/id="([^"]+)"[^>]*>예시 견적 요청\(RFQ\) 가운데 하나를 고르세요</)
  assert.ok(label, '고르라는 안내가 없다')
  assert.match(html, new RegExp(`role="group" aria-labelledby="${label[1]}"`))
  assert.equal(html.match(/<button type="button"[^>]* aria-pressed="false"/g)?.length, presets.length)
  assert.match(html, /<button type="button"[^>]* disabled[^>]*>예시 보기 ▶<\/button>/)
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
      `견적 범위 · 샘플 ₩ ${million(quote.low)} 백만 ~ ₩ ${million(quote.high)} 백만`,
      '마진율 · 샘플',
      '원가 구성 · 샘플 계산식 합계 ₩',
      '구리 지수 100 (기준)',
      '구리 지수에 따라 다시 계산',
      '샘플 계산식입니다. 실제 견적이나 원가 판단에 쓰지 마세요.',
    ]) assert.ok(quoteCard.text.includes(words), `${words}\n${quoteCard.text}`)

    const leadtimeCard = await draw('/src/lib/cards/LeadtimeCard.svelte', { leadtime })
    assert.equal(leadtimeCard.text, `04 납기 시나리오 샘플 표준 ${leadtime.standardWeeks}주 긴급 ${leadtime.rushWeeks}주`)
  }
})

test('견적 카드의 번호와 제목, 금액의 통화 기호와 단위가 떨어지지 않게 묶여 있다', async () => {
  for (const { quote } of presets) {
    const { html } = await draw('/src/lib/cards/QuoteCard.svelte', { quote })
    const tags = html.replace(/ class="[^"]*"/g, '')
    const amount = (v) => `<span><span>₩</span><span>${million(v)}</span><span>백만</span></span>`
    assert.ok(tags.includes('<div><span><span>03</span> 견적 <span>샘플</span></span> <span>구리 지수에 따라 다시 계산</span></div>'), tags)
    assert.ok(tags.includes(`<div>${amount(quote.low)} <span>~</span> ${amount(quote.high)}</div>`), tags)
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
})
