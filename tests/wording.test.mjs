// 소스와 문서에 사실과 다른 말이 없는지 확인한다
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { test } from 'node:test'
import { FORBIDDEN, NOTICE, NO_AI, RETIRED, ROOT, UNMARKED, findPhrases, read, readAll } from './texts.mjs'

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
  const source = readAll(join(ROOT, 'src')).map(([, text]) => text).join('\n')
  assert.equal(source.split(NO_AI).length - 1, 1)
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

test('어려운 낱말, 옛 금액 표기, 없앤 단추가 남아 있지 않다', () => {
  assert.deepEqual(findPhrases(files, RETIRED), [])
})

test('화면 소스에 12px보다 작은 글자가 없다', () => {
  let seen = 0
  const small = []
  for (const [name, text] of readAll(join(ROOT, 'src'))) {
    for (const [rule, css, js] of text.matchAll(/font-size:([^;}]+)|fontSize:\s*(\d+)/g)) {
      seen++
      // px로 적은 값은 12 이상, em으로 적은 값은 max(12px, …)로 바닥을 둔다. min(36px, 5.2cqi)는 가장 좁은 카드에서도 12px을 넘는다
      const size = (css ?? js).trim()
      const ok = /^max\(12px,/.test(size) || (/^min\(\d+px, *([\d.]+)cqi\)$/.test(size) && parseFloat(size.split(',')[1]) * 3.2 >= 12)
        || (/^\d+(px)?$/.test(size) && parseInt(size) >= 12)
      if (!ok) small.push(`${name}: ${rule}`)
    }
  }
  assert.ok(seen > 25, `글자 크기를 ${seen}개만 찾았다`)
  assert.deepEqual(small, [])
})
