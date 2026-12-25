// 차트를 브라우저 없이 SVG로 그려, 글자가 12px 이상이고 좁은 카드에서도 잘리거나 겹치지 않는지, 칸 위의 글자가 잘 보이는지 확인한다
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
let vite, cacheDir, presets, colors, bomOption, leadtimeOption, fitChart, drawChart

before(async () => {
  cacheDir = mkdtempSync(join(tmpdir(), 'dh-instantquote-charts-'))
  vite = await createServer({
    root: ROOT, cacheDir, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  ;({ RFQ_PRESETS: presets, MATERIAL_COLORS: colors } = await vite.ssrLoadModule('/src/lib/data/rfqPresets.ts'))
  ;({ bomOption } = await vite.ssrLoadModule('/src/lib/viz/bomChart.ts'))
  ;({ leadtimeOption } = await vite.ssrLoadModule('/src/lib/viz/leadtimeChart.ts'))
  ;({ fitChart, drawChart } = await vite.ssrLoadModule('/src/lib/viz/fitChart.ts'))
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

/** WCAG 대비. 색은 #rrggbb나 rgb(r,g,b)로 적는다 */
function contrast(a, b) {
  const [low, high] = [a, b].map((color) => {
    const rgb = color.startsWith('#') ? color.slice(1).match(/../g).map((hex) => parseInt(hex, 16)) : color.match(/\d+/g).map(Number)
    const [r, g, blue] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue
  }).sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

test('자재 그림: 다섯 자재 모두 글자와 칸 색의 대비가 4.5:1 이상이고 글자에 외곽선이 없다', () => {
  assert.equal(contrast('#FFFFFF', 'rgb(0,0,0)'), 21)
  const { series: [tree] } = bomOption(presets[0].bom, false)
  assert.deepEqual(tree.data.map((node) => node.material).sort(), Object.keys(colors).sort())
  for (const node of tree.data) {
    const text = node.label?.color ?? tree.label.color
    const stops = node.itemStyle.color.colorStops.map((stop) => stop.color)
    assert.ok(stops.includes(colors[node.material]))
    for (const color of stops) assert.ok(contrast(text, color) >= 4.5, `${node.material}: ${text} / ${color} = ${contrast(text, color).toFixed(2)}`)
    assert.equal(node.emphasis.itemStyle.color, node.itemStyle.color)   // 마우스를 올려도 칸 색이 그대로다
  }

  // 실제로 그린 글자도 정한 색이고 외곽선이 없다
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width: 400, height: 252 })
  chart.setOption(bomOption(presets[0].bom, false))
  const drawn = [...chart.renderToSVGString().matchAll(/<text([^>]*)>([^<]+)</g)]
  chart.dispose()
  for (const node of tree.data) for (const line of node.name.split('\n')) {
    const attrs = drawn.find(([, , text]) => text === line)[1]
    assert.equal(attrs.match(/fill="([^"]+)"/)[1].toUpperCase(), node.label.color)
    assert.doesNotMatch(attrs, /stroke/)
  }
})

test('자재 그림: 예시를 바꿀 때 카드가 높아져도 칸이 그림 아래까지 찬다', async () => {
  // 브라우저 대신 카드의 크기와 차트를 이어 주는 자리. 나머지는 ECharts가 실제로 계산한다
  const el = { clientWidth: 586, clientHeight: 304 }
  const real = echarts.init(null, null, { renderer: 'svg', ssr: true, width: el.clientWidth, height: el.clientHeight })
  const chart = {
    getWidth: () => real.getWidth(), getHeight: () => real.getHeight(),
    setOption: (...args) => real.setOption(...args),
    resize: () => real.resize({ width: el.clientWidth, height: el.clientHeight }),
  }
  const zr = real.getZr()
  const lowest = () => Math.max(...zr.storage.getDisplayList(true).filter((shape) => shape.type === 'rect' && shape.style.fill?.colorStops).map((shape) => {
    const box = shape.getBoundingRect().clone()
    box.applyTransform(shape.getComputedTransform())
    return box.y + box.height
  }))
  drawChart(chart, el, bomOption(presets[0].bom, true))
  assert.ok(el.clientHeight - lowest() <= 4)

  el.clientHeight = 332   // 새 예시의 글이 길어 옆 카드와 함께 높아졌다
  drawChart(chart, el, bomOption(presets[2].bom, true))
  zr.animation.update()
  fitChart(chart, el)     // 크기를 지켜보던 ResizeObserver도 한 번 부른다
  await new Promise((done) => setTimeout(done, 900))
  zr.animation.update()   // 0.75초 동안의 움직임이 끝난 장면
  const gap = el.clientHeight - lowest()
  real.dispose()
  assert.ok(gap <= 4, `아래쪽 ${gap}px이 비었다`)
})
