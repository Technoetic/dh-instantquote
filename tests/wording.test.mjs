// 소스와 문서에 사실과 다른 말이 없는지 확인한다
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { test } from 'node:test'
import { FORBIDDEN, NOTICE, ROOT, UNMARKED, findPhrases, read, readAll } from './texts.mjs'

const files = [
  ...readAll(join(ROOT, 'src')),
  ['index.html', read('index.html')],
  ['README.md', read('README.md')],
  ...readAll(join(ROOT, '.github/readme'), (name) => name.endsWith('.svg')),
]

test('안내문이 소스에 한 번, 조건 없이 보이는 자리에 있다', () => {
  const app = read('src/App.svelte')
  const at = app.indexOf(`<p class="notice">${NOTICE}</p>`)
  assert.notEqual(at, -1, 'App.svelte에 안내문이 없다')
  assert.ok(!app.slice(0, at).includes('{#'), '안내문 앞에 조건 블록이 열려 있다')
  assert.deepEqual(findPhrases(files, [NOTICE]), [`App.svelte: ${NOTICE}`])
})

test('사실과 다른 옛 문구가 소스, HTML, README, README 그림에 없다', () => {
  // 폴더 이름이 바뀌어 빈 목록을 보고 통과하는 일을 막는다
  const names = files.map(([name]) => name)
  for (const name of ['App.svelte', 'lib/Header.svelte', 'lib/RfqBar.svelte', 'index.html', 'README.md', 'hero.svg']) {
    assert.ok(names.includes(name), `${name}을 읽지 못했다`)
  }
  assert.deepEqual(findPhrases(files, FORBIDDEN), [])
})

test('샘플 표시가 없던 옛 이름표가 남아 있지 않다', () => {
  assert.deepEqual(findPhrases(files, UNMARKED), [])
})
