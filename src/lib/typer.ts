export interface Typer {
  /** 앞서 돌던 타이핑을 멈추고 새로 시작한다. instant면 한 번에 다 보여 준다. */
  start: (text: string, instant?: boolean) => void
  /** 남은 글자를 한 번에 보여 준다. */
  finish: () => void
  /** 타이머만 정리한다(화면에서 사라질 때). */
  stop: () => void
}

/** 요청 한 줄을 한 글자씩 보여 준다. 타이머는 언제나 하나만 돈다. */
export function createTyper(show: (text: string, typing: boolean) => void, stepMs = 22): Typer {
  let timer: ReturnType<typeof setInterval> | undefined
  let full = ''

  function stop() {
    clearInterval(timer)
    timer = undefined
  }

  function finish() {
    stop()
    show(full, false)
  }

  function start(text: string, instant = false) {
    stop()
    full = text
    if (instant) {
      finish()
      return
    }
    let shown = 0
    show('', true)
    timer = setInterval(() => {
      shown++
      if (shown >= full.length) finish()
      else show(full.slice(0, shown), true)
    }, stepMs)
  }

  return { start, finish, stop }
}
