import { Application, Container, Graphics, BlurFilter } from 'pixi.js'
import { createCockpitBackdrop } from './cockpitBackdrop'
import type { SpecResult } from '../data/rfqPresets'

export interface CutawayHandle { destroy: () => void }

interface FlowDot { g: Graphics; side: -1 | 1; phase: number }

// 조립과 흐름은 이 시간 안에 끝나고 멈춘 모습으로 남는다(WCAG 2.2.2: 5초 안). 끝나기 1초 전부터 느려진다
const MOVE_MS = 4500
const SLOW_MS = 1000

/** 한 번 움직인 뒤 멈춘다. still이면 조립이 끝난 모습을 한 번만 그리고 멈춘다(움직임 줄이기). */
export async function mountCutaway(el: HTMLElement, spec: SpecResult, still = false): Promise<CutawayHandle> {
  const app = new Application()
  await app.init({ background: '#0A1019', antialias: true, resizeTo: el, resolution: 2, autoDensity: true })
  el.appendChild(app.canvas)

  const W = app.screen.width
  const H = app.screen.height
  const cx = W / 2
  const cy = H / 2

  // --- 콕핏 백드롭 ---
  const backdrop = createCockpitBackdrop(W, H)
  app.stage.addChild(backdrop.container)
  backdrop.boot()

  // 단면도는 폭 256px로 그린다. 자리가 더 좁으면 양쪽이 잘리지 않게 줄인다
  const stage = new Container()
  stage.pivot.set(cx, cy)
  stage.position.set(cx, cy)
  stage.scale.set(Math.min(1, W / 264))
  app.stage.addChild(stage)

  // --- 절연등급/냉각 파싱 (열지도용) ---
  const insulItem = spec.items.find(i => i.label.includes('절연'))?.value ?? ''
  const coolItem = spec.items.find(i => i.label.includes('냉각'))?.value ?? ''
  const isH = insulItem.includes('H')          // H종(180℃) = 더 뜨거움
  const heatColor = isH ? 0xDC2626 : 0xF59E0B
  const hasAF = coolItem.includes('AF')        // 강제송풍 → 냉각 입자

  // --- 조립 레이어 ---
  const layers: Container[] = []
  const mk = (draw: (g: Graphics) => void): Container => {
    const c = new Container()
    const g = new Graphics()
    draw(g)
    c.addChild(g)
    c.alpha = 0
    c.pivot.set(cx, cy)
    c.position.set(cx, cy)
    c.scale.set(0.9)
    stage.addChild(c)
    layers.push(c)
    return c
  }

  // 1) 코어
  mk((g) => {
    for (let i = -4; i <= 4; i++) {
      g.rect(cx - 16 + i * 4, cy - 78, 3, 156).fill({ color: 0x9CA3AF, alpha: 0.55 + (i % 2 ? 0 : 0.25) })
    }
    g.rect(cx - 18, cy - 84, 36, 8).fill({ color: 0xB6BFCC, alpha: 0.7 })
    g.rect(cx - 18, cy + 76, 36, 8).fill({ color: 0xB6BFCC, alpha: 0.7 })
  })

  // 2) 권선
  mk((g) => {
    for (const side of [-1, 1]) {
      const ox = cx + side * 62
      for (let r = 0; r < 9; r++) {
        g.ellipse(ox, cy, 30 - r * 1.6, 70 - r * 4)
          .stroke({ color: 0xC77B3B, width: 2.2, alpha: 0.9 - r * 0.04 })
      }
    }
  })

  // 3) 몰딩
  mk((g) => {
    g.roundRect(cx - 116, cy - 96, 232, 192, 16)
      .fill({ color: 0x22D3EE, alpha: 0.05 })
      .stroke({ color: 0x22D3EE, width: 1.6, alpha: 0.55 })
  })

  // 4) 외함 + 부싱
  const bushings = [-50, 0, 50]
  mk((g) => {
    g.roundRect(cx - 128, cy - 112, 256, 224, 18).stroke({ color: 0x2B3A52, width: 2.5 })
    for (const bx of bushings) {
      g.circle(cx + bx, cy - 112, 7).fill({ color: 0x0A1019 }).stroke({ color: 0x22D3EE, width: 2 })
    }
  })

  // --- 활선 레이어 (조립 완료 후 표시) ---
  const live = new Container()
  live.alpha = 0
  stage.addChild(live)

  // 열지도 글로우 (권선 위, 절연등급 색온도)
  const heat = new Graphics()
  heat.filters = [new BlurFilter({ strength: 14 })]
  heat.blendMode = 'add'
  for (const side of [-1, 1]) {
    heat.ellipse(cx + side * 62, cy, 32, 72).fill({ color: heatColor, alpha: 0.5 })
  }
  live.addChild(heat)

  // 권선 통전 입자 — 블룸은 부모에 1개만(입자별 필터 X, 성능)
  const flowLayer = new Container()
  flowLayer.blendMode = 'add'
  flowLayer.filters = [new BlurFilter({ strength: 3 })]
  live.addChild(flowLayer)
  const dots: FlowDot[] = []
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 7; i++) {
      const g = new Graphics()
      g.circle(0, 0, 2.6).fill({ color: 0x22D3EE })
      flowLayer.addChild(g)
      dots.push({ g, side, phase: i / 7 })
    }
  }

  // 자속선 (상하 요크 연결, 밝기 마디 흐름)
  const flux = new Graphics()
  flux.blendMode = 'add'
  live.addChild(flux)

  // 냉각 입자 (AF만)
  const coolLayer = new Container()
  coolLayer.blendMode = 'add'
  live.addChild(coolLayer)
  const coolDots: { g: Graphics; t: number; side: -1 | 1 }[] = []
  if (hasAF) {
    for (let i = 0; i < 8; i++) {
      const g = new Graphics()
      g.circle(0, 0, 1.8).fill({ color: 0x22D3EE })
      coolLayer.addChild(g)
      coolDots.push({ g, t: i / 8, side: i % 2 ? 1 : -1 })
    }
  }

  // 부싱 글로우
  const bushGlow = new Graphics()
  bushGlow.filters = [new BlurFilter({ strength: 5 })]
  bushGlow.blendMode = 'add'
  live.addChild(bushGlow)

  // 권선 타원 경로 샘플 (반경 기준 중간 링)
  const windPoint = (side: number, t: number) => {
    const ox = cx + side * 62
    const a = t * Math.PI * 2
    return { x: ox + Math.cos(a) * 22, y: cy + Math.sin(a) * 50 }
  }

  let t = 0
  let flow = 0   // 흐름이 나아간 시간. 끝날 때가 되면 t보다 느리게 간다
  const completeT = 160 + layers.length * 240 + 320

  function frame(dt: number) {
    t += dt
    const step = dt * Math.min(1, Math.max(0, (MOVE_MS - t) / SLOW_MS))
    flow += step

    // 조립 페이즈
    layers.forEach((c, idx) => {
      const appear = 160 + idx * 240
      const o = Math.min(1, Math.max(0, (t - appear) / 320))
      const eased = 1 - Math.pow(1 - o, 3)
      c.alpha = eased
      c.scale.set(0.9 + 0.1 * eased)
    })

    // 활선 페이즈
    if (t > completeT) {
      live.alpha = Math.min(1, (t - completeT) / 500)
      const tt = flow / 1000

      // 열지도 호흡 (0.8Hz)
      const heatPulse = 0.35 + Math.abs(Math.sin(tt * Math.PI * 0.8)) * (hasAF ? 0.2 : 0.35)
      heat.alpha = heatPulse

      // 권선 통전 입자 (좌=위→아래, 우=아래→위)
      dots.forEach((d) => {
        d.phase = (d.phase + step / 1800) % 1
        const tparam = d.side < 0 ? d.phase : 1 - d.phase
        const p = windPoint(d.side, tparam)
        d.g.x = p.x; d.g.y = p.y
        // 시안→앰버 그라데이션
        d.g.tint = d.phase < 0.5 ? 0x22D3EE : 0xFFB454
        d.g.alpha = 0.5 + 0.5 * Math.sin(d.phase * Math.PI)
      })

      // 자속선 마디 흐름
      flux.clear()
      const fluxPhase = (tt * 0.5) % 1
      for (const side of [-0.5, 0.5]) {
        const fx = cx + side * 30
        for (let s = 0; s <= 1; s += 0.05) {
          const yy = cy - 78 + s * 156
          const bright = Math.max(0, Math.sin((s - fluxPhase) * Math.PI * 2)) * 0.5
          if (bright > 0.05) {
            flux.circle(fx, yy, 1.6).fill({ color: 0x22D3EE, alpha: bright })
          }
        }
      }

      // 냉각 입자 (위로 상승)
      coolDots.forEach((c) => {
        c.t = (c.t + step / 2600) % 1
        c.g.x = cx + c.side * 62
        c.g.y = cy + 72 - c.t * 150
        c.g.alpha = Math.sin(c.t * Math.PI) * 0.6
      })

      // 부싱 호흡 (위상차)
      bushGlow.clear()
      bushings.forEach((bx, i) => {
        const b = 0.3 + Math.abs(Math.sin(tt * 1.5 + i * 0.6)) * 0.5
        bushGlow.circle(cx + bx, cy - 112, 6).fill({ color: 0x22D3EE, alpha: b })
      })
    }
  }

  if (still) {
    app.ticker.stop()
    frame(completeT + 500)
    app.render()
  } else {
    // deltaMS는 느린 기기에서 100ms로 잘리므로 실제로 지난 시간(elapsedMS)으로 센다
    app.ticker.add((tk) => {
      const backdropMoving = backdrop.tick(tk.elapsedMS)
      frame(tk.elapsedMS)
      if (t >= MOVE_MS && !backdropMoving) app.ticker.stop()   // 이번 장면까지는 그려진다
    })
  }

  return {
    // 첫 인자를 true로 주면 다른 카드가 함께 쓰는 PixiJS 자원까지 비워져 그 카드가 멈춘다
    destroy() { app.destroy({ removeView: true }, { children: true }) },
  }
}
