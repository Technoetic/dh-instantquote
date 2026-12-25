// 요청 한 줄을 한 글자씩 보여 주는 타이머가 언제나 하나만 도는지 확인한다
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTyper } from '../src/lib/typer.ts'

const STEP = 22

function setup(t) {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const shown = []
  const typer = createTyper((text, typing) => shown.push([text, typing]), STEP)
  return { typer, shown, tick: (steps) => { for (let i = 0; i < steps; i++) t.mock.timers.tick(STEP) } }
}

test('한 글자씩 나오고 다 나오면 멈춘다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다')
  tick(10)
  assert.deepEqual(shown, [['', true], ['가', true], ['가나', true], ['가나다', false]])
})

test('같은 예시를 연달아 눌러도 타이머는 하나다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다라')
  typer.start('가나다라')
  shown.length = 0
  tick(1)
  assert.deepEqual(shown, [['가', true]])   // 타이머가 둘이면 한 칸에 두 번 나온다
  tick(10)
  assert.equal(shown.length, 4)
})

test('글자가 나오는 중에 다른 예시를 고르면 앞 요청은 더 나오지 않는다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다라')
  tick(2)
  typer.start('ABCD')
  shown.length = 0
  tick(10)
  assert.deepEqual(shown, [['A', true], ['AB', true], ['ABC', true], ['ABCD', false]])
})

test('움직임 줄이기면 한 번에 나온다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다', true)
  tick(10)
  assert.deepEqual(shown, [['가나다', false]])
})

test('예시 보기를 누르면 남은 글자가 한 번에 나오고 타이머가 멈춘다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다라')
  tick(1)
  typer.finish()
  tick(10)
  assert.deepEqual(shown, [['', true], ['가', true], ['가나다라', false]])
})

test('화면에서 사라지면 아무것도 더 나오지 않는다', (t) => {
  const { typer, shown, tick } = setup(t)
  typer.start('가나다라')
  typer.stop()
  tick(10)
  assert.deepEqual(shown, [['', true]])
})
