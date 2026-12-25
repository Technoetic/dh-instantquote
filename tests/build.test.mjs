// npm run build와 같은 명령으로 임시 폴더에 빌드해, 방문자가 받을 파일을 확인한다
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { FORBIDDEN, NOTICE, ROOT, UNMARKED, findPhrases, read, readAll } from './texts.mjs'

const out = mkdtempSync(join(tmpdir(), 'dh-instantquote-dist-'))
let files

before(() => {
  assert.equal(JSON.parse(read('package.json')).scripts.build, 'vite build')
  const env = { ...process.env }
  delete env.NODE_ENV   // 시험을 돌리는 환경이 빌드 결과를 바꾸지 않게 한다
  execFileSync(process.execPath,
    [join(ROOT, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'],
    { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'inherit'] })
  files = readAll(out)
})

after(() => rmSync(out, { recursive: true, force: true }))

test('화면을 그리는 스크립트에 안내문이 들어 있다', () => {
  const scripts = files.filter(([name]) => name.endsWith('.js'))
  assert.equal(findPhrases(scripts, [NOTICE]).length, 1)
})

test('빌드 결과에 옛 문구와 옛 이름표가 없다', () => {
  assert.ok(files.some(([name]) => name === 'index.html'))
  assert.deepEqual(findPhrases(files, [...FORBIDDEN, ...UNMARKED]), [])
})

test('HTML 제목이 샘플임을 알리고, 파일은 상대 경로로 부른다', () => {
  const html = files.find(([name]) => name === 'index.html')[1]
  assert.match(html, /<title>DH InstantQuote · 변압기 견적 예시 화면\(샘플\)<\/title>/)
  assert.match(html, /<script type="module"[^>]* src="\.\/assets\/[^"]+\.js"/)   // Pages에서는 /dh-instantquote/ 아래에 놓인다
})

test('배포 워크플로가 타입 검사, 시험, 빌드를 차례로 돌린다', () => {
  assert.equal(JSON.parse(read('package.json')).scripts.check, 'svelte-check --tsconfig ./tsconfig.json')
  const runs = [...read('.github/workflows/deploy.yml').matchAll(/^ +- run: (.+)$/gm)].map(([, command]) => command)
  assert.deepEqual(runs, ['npm ci', 'npm run check', 'npm test', 'npm run build'])
})
