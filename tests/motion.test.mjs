// 움직이는 그림이 5초 안에 멈추고, 멈춘 뒤에는 다시 그리지 않는지 확인한다(WCAG 2.2.2).
// 화면에 그리는 부분만 가짜로 바꾸고, 도형과 시계(Ticker)는 PixiJS의 것을 그대로 쓴다
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, mock, test } from 'node:test'
import { createServer } from 'vite'
import { ROOT } from './texts.mjs'

const FAKE_PIXI = `
import { Container, Graphics, Text, Ticker, UPDATE_PRIORITY } from 'pixi.js'
export { Container, Graphics, Text }
export class BlurFilter {}
export class Application {
  async init() {
    this.screen = { width: 260, height: 244 }
    this.canvas = {}
    this.stage = new Container()
    this.renders = 0
    this.ticker = new Ticker()
    this.ticker.add(this.render, this, UPDATE_PRIORITY.LOW)
    this.ticker.start()
    globalThis.lastApp = this
  }
  render() { this.renders++; this.shown = globalThis.snapshot(this.stage) }
  destroy() { this.ticker.destroy() }
}`

let vite, cacheDir, presets, mountCutaway, mountGauge, createCockpitBackdrop
let clock = 0, frames = new Map(), nextId = 1

/** 장면에서 눈에 보이는 상태를 글로 옮긴다. 두 글이 같으면 같은 그림이다 */
const look = (node) => [
  node.alpha, node.x, node.y, node.scale.x, node.visible, node.tint, node.text,
  node.context?.instructions.map((i) => [i.action, i.data.style?.color, i.data.style?.alpha, i.data.path?.instructions]),
  node.children.map(look),
]
globalThis.snapshot = (node) => JSON.stringify(look(node))

before(async () => {
  mock.method(performance, 'now', () => clock)
  globalThis.requestAnimationFrame = (fn) => { frames.set(nextId, fn); return nextId++ }
  globalThis.cancelAnimationFrame = (id) => { frames.delete(id) }
  cacheDir = mkdtempSync(join(tmpdir(), 'dh-instantquote-motion-'))
  vite = await createServer({
    root: ROOT, cacheDir, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [{
      name: 'fake-pixi', enforce: 'pre',
      transform: (code, id) => (id.includes('/src/lib/viz/') ? code.replace("from 'pixi.js'", "from 'virtual:fake-pixi'") : null),
      resolveId: (id) => (id === 'virtual:fake-pixi' ? '\0fake-pixi' : null),
      load: (id) => (id === '\0fake-pixi' ? FAKE_PIXI : null),
    }],
  })
  presets = (await vite.ssrLoadModule('/src/lib/data/rfqPresets.ts')).RFQ_PRESETS
  ;({ mountCutaway } = await vite.ssrLoadModule('/src/lib/viz/transformerCutaway.ts'))
  ;({ mountGauge } = await vite.ssrLoadModule('/src/lib/viz/marginGauge.ts'))
  ;({ createCockpitBackdrop } = await vite.ssrLoadModule('/src/lib/viz/cockpitBackdrop.ts'))
})

beforeEach(() => { frames.clear() })

after(async () => {
  mock.restoreAll()
  await vite?.close()
  rmSync(cacheDir, { recursive: true, force: true })
})

const el = { appendChild() {} }

/** 시간을 ms만큼 보낸다. fps는 1초에 그리는 횟수다 */
function pass(ms, fps) {
  const end = clock + ms
  while (clock + 1000 / fps <= end) {
    clock += 1000 / fps
    const due = [...frames.values()]
    frames.clear()
    for (const fn of due) fn(clock)
  }
  clock = end
}

/** 5초 안에 움직이다가 멈추고, 그 뒤 10초 동안 한 번도 다시 그리지 않는다 */
function assertSettles(app, fps, where) {
  const drawn = app.renders
  pass(200, fps)
  const early = app.shown
  pass(4800, fps)
  assert.ok(app.renders - drawn > 2, `${where}: 움직이지 않았다`)
  assert.notEqual(app.shown, early, `${where}: 그림이 바뀌지 않았다`)
  assert.equal(frames.size, 0, `${where}: 5초 뒤에도 다음 장면을 예약했다`)
  assert.equal(app.shown, snapshot(app.stage), `${where}: 마지막 모습이 그려지지 않았다`)
  const settled = app.renders
  pass(10000, fps)
  assert.equal(app.renders, settled, `${where}: 멈춘 뒤에 다시 그렸다`)
}

const labelOf = (app) => app.stage.children.find((node) => typeof node.text === 'string').text

test('단면 개념도: 예시마다 5초 안에 조립을 마치고 멈춘다. 느린 기기에서도 같다', async () => {
  for (const { chip, spec } of presets) for (const fps of [144, 60, 5]) {
    const handle = await mountCutaway(el, spec)
    const app = lastApp
    assertSettles(app, fps, `${chip} ${fps}fps`)
    const parts = app.stage.children[1].children   // 조립 네 겹과 흐름
    assert.deepEqual(parts.map((part) => part.alpha), [1, 1, 1, 1, 1], `${chip} ${fps}fps`)
    handle.destroy()
  }
})

test('마진율 게이지: 5초 안에 멈추고, 값이 바뀌면 다시 움직였다가 멈춘다', async () => {
  for (const fps of [144, 60, 5]) {
    const handle = await mountGauge(el)
    const app = lastApp
    for (const value of [8.4, 9.1, 2, -6.8, 16]) {   // 경계 4%와 8%를 넘어 불꽃이 튀는 경우도 있다
      handle.update(value)
      assertSettles(app, fps, `${value}% ${fps}fps`)
      assert.equal(labelOf(app), `${value.toFixed(1)}%`)
    }
    handle.update(16)   // 같은 값이면 멈춘 채로 있다
    assert.equal(frames.size, 0)
    handle.destroy()
  }
})

test('배경의 가로줄: 5초 안에 한 번 지나가고 사라진다', () => {
  const { container, boot, tick } = createCockpitBackdrop(260, 244)
  const scan = container.children[1]
  assert.equal(scan.alpha, 0)   // 움직이기 전에도 줄이 보이지 않는다
  boot()
  assert.equal(tick(1000), true)
  assert.ok(scan.alpha > 0 && scan.y > 0)
  assert.equal(tick(4000), false)
  assert.equal(scan.alpha, 0)
  const rest = snapshot(container)
  assert.equal(tick(3000), false)
  assert.equal(snapshot(container), rest)
})

test('움직임 줄이기: 처음부터 멈춰 있고, 게이지는 값이 바뀔 때 한 번만 그린다', async () => {
  const cutaway = await mountCutaway(el, presets[0].spec, true)
  assert.deepEqual([frames.size, lastApp.renders], [0, 1])
  assert.deepEqual(lastApp.stage.children[1].children.map((part) => part.alpha), [1, 1, 1, 1, 1])
  cutaway.destroy()

  const gauge = await mountGauge(el, true)
  const drawn = lastApp.renders
  gauge.update(2)
  assert.deepEqual([frames.size, lastApp.renders, labelOf(lastApp)], [0, drawn + 1, '2.0%'])
  pass(1000, 60)
  assert.equal(lastApp.renders, drawn + 1)
  gauge.destroy()
})
