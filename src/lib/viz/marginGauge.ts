import { Application, Container, Graphics, Text, BlurFilter } from 'pixi.js'
import { createCockpitBackdrop } from './cockpitBackdrop'

export interface GaugeHandle { update: (marginPct: number) => void; destroy: () => void }

const MIN = 0, MAX = 14 // 마진율 0~14% 스케일
function colorFor(m: number): number {
  if (m >= 8) return 0x10B981
  if (m >= 4) return 0xF59E0B
  return 0xDC2626
}
// 0%는 왼쪽 끝, 14%는 오른쪽 끝. 화면은 아래로 갈수록 y가 커지므로 π → 2π로 돌아야 위쪽 반원이 된다
const angFor = (m: number) => {
  const clamped = Math.min(MAX, Math.max(MIN, m))
  return Math.PI + ((clamped - MIN) / (MAX - MIN)) * Math.PI
}

interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: number }

// 값이 바뀐 뒤 이 시간이 지나면 바늘을 제자리에 두고 멈춘다(WCAG 2.2.2: 5초 안). 보통은 그보다 먼저 멈춘다
const MOVE_MS = 4500
const REST = 0.005   // 바늘이 목표에 이만큼(%p) 가까워지고 느려지면 멈춘 것으로 본다

/** 값이 바뀔 때만 움직이고 멈춘 뒤에는 다시 그리지 않는다. still이면 바늘이 흔들리지 않고 값이 바뀔 때 한 번만 다시 그린다(움직임 줄이기). */
export async function mountGauge(el: HTMLElement, still = false): Promise<GaugeHandle> {
  const app = new Application()
  await app.init({ backgroundAlpha: 0, antialias: true, resizeTo: el, resolution: 2, autoDensity: true })
  el.appendChild(app.canvas)

  const W = app.screen.width
  const H = app.screen.height
  const cx = W / 2
  const cy = H * 0.7
  const R = Math.min(W * 0.42, cy - 16)

  // --- 콕핏 백드롭 ---
  const backdrop = createCockpitBackdrop(W, H)
  app.stage.addChild(backdrop.container)
  backdrop.boot()

  // --- 트랙 ---
  const track = new Graphics()
  track.arc(cx, cy, R, Math.PI, 0).stroke({ color: 0x1F2A3D, width: 14, cap: 'round' })
  app.stage.addChild(track)

  // 임계 틱 마커 (4%, 8%)
  const ticks = new Graphics()
  for (const m of [4, 8]) {
    const a = angFor(m)
    ticks.moveTo(cx + Math.cos(a) * (R - 9), cy + Math.sin(a) * (R - 9))
      .lineTo(cx + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9))
      .stroke({ color: 0x3E5068, width: 2 })
  }
  app.stage.addChild(ticks)

  // --- 잔상 트레일 ---
  const trail = new Graphics()
  app.stage.addChild(trail)

  // --- fill 아크 (바닥 + 블룸 사본) ---
  const fill = new Graphics(); app.stage.addChild(fill)
  const fillGlow = new Graphics()
  fillGlow.filters = [new BlurFilter({ strength: 6 })]
  fillGlow.blendMode = 'add'
  app.stage.addChild(fillGlow)

  // --- 파티클(스파크) ---
  const sparkLayer = new Container()
  sparkLayer.blendMode = 'add'
  app.stage.addChild(sparkLayer)
  const sparkPool: { g: Graphics; s: Spark }[] = []
  for (let i = 0; i < 28; i++) {
    const g = new Graphics()
    g.circle(0, 0, 2.4).fill({ color: 0xffffff })
    g.visible = false
    sparkLayer.addChild(g)
    sparkPool.push({ g, s: { x: 0, y: 0, vx: 0, vy: 0, life: 0, color: 0xffffff } })
  }

  // --- 바늘 + 끝 발광 ---
  const needle = new Graphics(); app.stage.addChild(needle)
  const needleTip = new Graphics()
  needleTip.filters = [new BlurFilter({ strength: 6 })]
  needleTip.blendMode = 'add'
  app.stage.addChild(needleTip)

  // 위험 비네트
  const vignette = new Graphics()
  app.stage.addChild(vignette)

  // --- 라벨 ---
  const label = new Text({
    text: '', style: { fill: 0xE5EDF5, fontSize: 24, fontFamily: 'JetBrains Mono, monospace', fontWeight: '600' },
  })
  label.anchor.set(0.5, 0.5); label.x = cx; label.y = cy + 23   // 바늘과 겹치지 않게 축 아래에 둔다
  app.stage.addChild(label)

  // --- 상태 (스프링) ---
  let target = 8
  let cur = 8
  let vel = 0
  let prevForCross = 8
  let since = 0   // 값이 바뀐 뒤 지난 시간(ms)

  function emitSparks(ang: number, color: number) {
    const tipX = cx + Math.cos(ang) * (R - 18)
    const tipY = cy + Math.sin(ang) * (R - 18)
    const tang = ang + Math.PI / 2
    let emitted = 0
    for (const p of sparkPool) {
      if (p.s.life > 0) continue
      const spread = (Math.random() - 0.5) * 1.4
      const speed = 1.6 + Math.random() * 2.4
      p.s.x = tipX; p.s.y = tipY
      p.s.vx = Math.cos(tang + spread) * speed
      p.s.vy = Math.sin(tang + spread) * speed
      p.s.life = 1
      p.s.color = color
      p.g.tint = color
      p.g.visible = true
      if (++emitted >= 16) break
    }
  }

  function render() {
    const col = colorFor(cur)
    const ang = angFor(cur)

    // 잔상
    trail.clear()
    for (let k = 1; k <= 3; k++) {
      const a2 = angFor(cur + vel * k * 2.2)
      trail.moveTo(cx, cy)
        .lineTo(cx + Math.cos(a2) * (R - 22), cy + Math.sin(a2) * (R - 22))
        .stroke({ color: col, width: 3, alpha: 0.10 / k, cap: 'round' })
    }

    // fill 아크 + 글로우
    for (const gg of [fill, fillGlow]) {
      gg.clear()
      gg.arc(cx, cy, R, Math.PI, ang).stroke({ color: col, width: 14, cap: 'round' })
    }

    // 바늘
    needle.clear()
    const tx = cx + Math.cos(ang) * (R - 18)
    const ty = cy + Math.sin(ang) * (R - 18)
    const perpL = ang + Math.PI / 2, perpR = ang - Math.PI / 2
    needle.moveTo(cx + Math.cos(perpL) * 5, cy + Math.sin(perpL) * 5)
      .lineTo(tx, ty)
      .lineTo(cx + Math.cos(perpR) * 5, cy + Math.sin(perpR) * 5)
      .fill({ color: col })
    needle.circle(cx, cy, 7).fill({ color: col })
    needleTip.clear()
    needleTip.circle(tx, ty, 7).fill({ color: col })

    label.text = `${(Math.round(cur * 10) / 10 || 0).toFixed(1)}%`   // 0 근처에서 '-0.0%'가 되지 않게
    label.style.fill = col

    // 위험 경고색 (마진 < 4%): 호흡 제거 → 카드 하단 고정 그라데이션(계기 톤)
    vignette.clear()
    if (cur < 4) {
      const bands = 8
      for (let i = 0; i < bands; i++) {
        const y = H * (0.6 + (0.4 * i) / bands)
        const a = 0.012 * (i + 1)
        vignette.rect(0, y, W, H / bands + 1).fill({ color: 0xDC2626, alpha: a })
      }
    }
  }

  if (still) app.ticker.stop()
  else app.ticker.add((t) => {
    const dt = t.elapsedMS   // deltaMS는 느린 기기에서 100ms로 잘려 실제 시간보다 늦게 간다
    since += dt
    const timeUp = since >= MOVE_MS
    const backdropMoving = backdrop.tick(dt)

    // 스프링 (언더댐핑)
    const k = 0.12, damp = 0.78
    vel += (target - cur) * k
    vel *= damp
    cur += vel
    const rested = timeUp || (Math.abs(target - cur) < REST && Math.abs(vel) < REST)
    if (rested) { cur = target; vel = 0 }

    // 임계 교차 감지 → 스파크
    for (const thr of [4, 8]) {
      const crossedDown = prevForCross > thr && cur <= thr
      const crossedUp = prevForCross < thr && cur >= thr
      if (crossedDown || crossedUp) {
        const color = crossedDown ? (thr === 4 ? 0xDC2626 : 0xF59E0B) : (thr === 8 ? 0x10B981 : 0xF59E0B)
        emitSparks(angFor(cur), color)
      }
    }
    prevForCross = cur

    // 스파크 업데이트
    for (const p of sparkPool) {
      if (p.s.life <= 0) continue
      p.s.life = timeUp ? 0 : p.s.life - dt / 500
      p.s.vy += 0.06
      p.s.x += p.s.vx
      p.s.y += p.s.vy
      if (p.s.life <= 0) { p.g.visible = false; continue }
      p.g.x = p.s.x; p.g.y = p.s.y; p.g.alpha = p.s.life
    }

    render()
    if (rested && !backdropMoving && sparkPool.every(p => p.s.life <= 0)) app.ticker.stop()   // 이번 장면까지는 그려진다
  })

  function update(marginPct: number) {
    if (still) {
      cur = target = marginPct
      render()
      app.render()
    } else if (marginPct !== target) {
      target = marginPct
      since = 0
      app.ticker.start()   // 멈춰 있었다면 다시 움직인다
    }
  }
  update(8)
  cur = 8 // 첫 표시는 즉시

  return {
    update,
    // 첫 인자를 true로 주면 다른 카드가 함께 쓰는 PixiJS 자원까지 비워져 그 카드가 멈춘다
    destroy() { app.destroy({ removeView: true }, { children: true }) },
  }
}
