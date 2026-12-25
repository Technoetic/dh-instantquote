import { Container, Graphics } from 'pixi.js'

export interface BackdropHandle {
  container: Container
  /** 지난 시간만큼 움직인다. 아직 움직이는 중이면 true, 다 멈췄으면 false */
  tick: (elapsedMS: number) => boolean
  /** 카드가 나타날 때 한 번 부른다. 스윕과 가로줄이 한 번씩 지나간다 */
  boot: () => void
}

/**
 * 콕핏 백드롭 — 두 PixiJS 캔버스(단면도·게이지)가 공유하는 가장 뒤 레이어.
 * 블루프린트 격자(초저강도) + 등장 시 위→아래 스캔라인 1회 + 좌→우 부팅 스윕 1회.
 * 4초 안에 모두 지나가고 격자만 남는다(WCAG 2.2.2: 저절로 움직이는 것은 5초 안에 멈춘다). 새 라이브러리 0개.
 */
export function createCockpitBackdrop(w: number, h: number): BackdropHandle {
  const container = new Container()

  // 1) 블루프린트 격자 (정적, alpha 0.05)
  const grid = new Graphics()
  const step = 32
  for (let x = 0; x <= w; x += step) {
    grid.moveTo(x, 0).lineTo(x, h)
  }
  for (let y = 0; y <= h; y += step) {
    grid.moveTo(0, y).lineTo(w, y)
  }
  grid.stroke({ color: 0x22D3EE, width: 1, alpha: 0.05 })
  container.addChild(grid)

  // 2) 스캔라인 (위→아래, add blend로 통과 시만 밝아짐)
  const scan = new Graphics()
  scan.rect(0, 0, w, 2).fill({ color: 0x22D3EE, alpha: 0.22 })
  scan.blendMode = 'add'
  scan.alpha = 0
  container.addChild(scan)

  // 3) 부팅 스윕 (좌→우, 등장 시 1회)
  const sweep = new Graphics()
  sweep.rect(0, 0, 90, h).fill({ color: 0x22D3EE, alpha: 0.10 })
  sweep.blendMode = 'add'
  sweep.alpha = 0
  container.addChild(sweep)

  let scanT = -1 // -1 = 비활성
  const SCAN_DUR = 4000 // ms
  let bootT = -1 // -1 = 비활성
  const BOOT_DUR = 900

  function tick(elapsedMS: number) {
    if (scanT >= 0) {
      scanT += elapsedMS
      const sp = scanT / SCAN_DUR
      if (sp >= 1) {
        scanT = -1
        scan.alpha = 0
      } else {
        scan.y = sp * h
        scan.alpha = Math.sin(sp * Math.PI) // 위/아래 끝에서 페이드
      }
    }

    if (bootT >= 0) {
      bootT += elapsedMS
      const bp = bootT / BOOT_DUR
      if (bp >= 1) {
        bootT = -1
        sweep.alpha = 0
      } else {
        sweep.x = bp * (w + 90) - 90
        sweep.alpha = Math.sin(bp * Math.PI) // 양끝 페이드
      }
    }
    return scanT >= 0 || bootT >= 0
  }

  function boot() { scanT = 0; bootT = 0 }

  return { container, tick, boot }
}
