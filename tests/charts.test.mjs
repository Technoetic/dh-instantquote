// 차트를 브라우저 없이 SVG로 그려, 글자가 12px 이상이고 좁은 카드에서도 잘리거나 겹치지 않는지 확인한다
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import * as echarts from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { createServer } from 'vite'
import { ROOT } from './texts.mjs'

const CARDS = [288, 320, 340, 360, 380, 400, 480, 620]   // 카드 폭(288은 320px 화면). 그림은 양옆 여백 18px과 테두리를 뺀 폭에 그린다
let vite, cacheDir, presets, bomOption, leadtimeOption

before(async () => {
  cacheDir = mkdtempSync(join(tmpdir(), 'dh-instantquote-charts-'))
  vite = await createServer({
    root: ROOT, cacheDir, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  presets = (await vite.ssrLoadModule('/src/lib/data/rfqPresets.ts')).RFQ_PRESETS
  ;({ bomOption } = await vite.ssrLoadModule('/src/lib/viz/bomChart.ts'))
  ;({ leadtimeOption } = await vite.ssrLoadModule('/src/lib/viz/leadtimeChart.ts'))
  echarts.use([SVGRenderer])
})

after(async () => {
  await vite?.close()
  rmSync(cacheDir, { recursive: true, force: true })
})

/** 글자 폭을 넉넉하게 어림한다: 한글은 글자 크기만큼, 나머지는 0.62배 */
const widthOf = (text, size) => [...text].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 1 : 0.62) * size, 0)

/** 그림에 나온 글자를 [글, 크기, 왼쪽, 오른쪽, 위, 아래]로 돌려준다 */
function texts(option, width, height) {
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width, height })
  chart.setOption(option)
  const svg = chart.renderToSVGString()
  chart.dispose()
  return [...svg.matchAll(/<text([^>]*)>([^<]+)<\/text>/g)].map(([, attrs, text]) => {
    const size = parseFloat(attrs.match(/font-size:\s*([\d.]+)px/)[1])
    const [, dx = 0, dy = 0] = attrs.match(/transform="translate\(([-\d.]+) ([-\d.]+)\)/) ?? []
    const x = +dx + +(attrs.match(/ x="([-\d.]+)"/)?.[1] ?? 0)
    const y = +dy + +(attrs.match(/ y="([-\d.]+)"/)?.[1] ?? 0)
    const w = widthOf(text, size)
    const anchor = attrs.match(/text-anchor="(\w+)"/)?.[1] ?? 'start'
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
    const mid = attrs.includes('dominant-baseline="central"') ? y : y - size * 0.35
    return { text, size, left, right: left + w, top: mid - size / 2, bottom: mid + size / 2 }
  })
}

const hits = (all) => all.flatMap((a, i) => all.slice(i + 1)
  .filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
  .map((b) => `${a.text} / ${b.text}`))

test('납기 그림: 글자가 12px 이상이고 어느 카드 폭에서도 겹치거나 밖으로 나가지 않는다', () => {
  for (const { chip, leadtime } of presets) for (const mode of ['standard', 'rush']) for (const card of CARDS) {
    const width = card - 38
    const all = texts(leadtimeOption(leadtime[mode], mode, false), width, 264)
    const where = `${chip} ${mode} 카드 ${card}px`
    for (const s of leadtime[mode]) assert.ok(all.some((t) => t.text === s.name), `${where}: ${s.name}이 없다`)
    assert.deepEqual(all.filter((t) => t.size < 12), [], where)
    assert.deepEqual(hits(all), [], where)
    assert.deepEqual(all.filter((t) => t.left < 0 || t.right > width || t.top < 0 || t.bottom > 264).map((t) => t.text), [], where)
  }
})

test('자재 그림: 글자가 12px 이상이고 자재 이름과 비중이 잘리지 않는다', () => {
  for (const { chip, bom } of presets) for (const card of CARDS) {
    const width = card - 38
    const all = texts(bomOption(bom, false), width, 252)
    const where = `${chip} 카드 ${card}px`
    const words = all.map((t) => t.text)
    for (const node of bom) for (const line of [...node.name.split(/ |(?<=·)/), `${node.value}%`]) {
      assert.ok(words.includes(line), `${where}: ${line}이 없다 (${words.join(', ')})`)
    }
    assert.deepEqual(all.filter((t) => t.size < 12), [], where)
    assert.deepEqual(hits(all), [], where)
  }
})
