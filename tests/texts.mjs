// 여러 시험이 함께 쓰는 문구와 파일 읽기
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('../', import.meta.url))

// 화면 위쪽에 늘 보이는 안내문. 이 문장 그대로여야 한다
export const NOTICE = '미리 적어 둔 견적 예시 세 건을 보여 줍니다. 준비된 예시이며 AI를 부르지 않습니다. 견적 화면의 구상을 보여 주려고 2026년 6월에 만든 공개 화면이고, 고객사에 넘긴 시스템이 아닙니다. 금액과 납기는 모두 샘플입니다.'

// 안내문 안에서도 이 문장은 글자 하나 바꾸지 않는다
export const NO_AI = '준비된 예시이며 AI를 부르지 않습니다.'

// 사실과 다른 옛 문구. 어디에도 다시 나오면 안 된다
export const FORBIDDEN = ['추론 엔진', '응답 {', 'AI 분석', 'AI 견적 엔진', '60초', 'ms</']

// 샘플이라는 표시 없이 쓰던 옛 이름표
export const UNMARKED = ['예상 견적', '예상 마진율', '원가 산출 분해', '(현재)', '구리 시세 연동', '견적 레인지']

// 쉬운 말로 바꾼 낱말, 포트폴리오와 맞춘 금액 표기의 옛 꼴, 없앤 단추
export const RETIRED = ['슈퍼사이클', 'ODM', '무유증', '₩', '백만', '예시 보기 ▶', '한 글자씩']

export const read = (path) => readFileSync(join(ROOT, path), 'utf8')

/** 폴더 안의 파일을 모두 읽어 [이름, 내용] 목록으로 돌려준다 */
export const readAll = (dir, keep = () => true) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && keep(entry.name))
  .map((entry) => join(entry.parentPath, entry.name))
  .map((path) => [relative(dir, path).split(sep).join('/'), readFileSync(path, 'utf8')])

/** 파일 목록에서 찾은 문구를 '파일: 문구'로 돌려준다. 없으면 빈 목록이다 */
export const findPhrases = (files, phrases) => files.flatMap(([name, text]) =>
  phrases.filter((phrase) => text.includes(phrase)).map((phrase) => `${name}: ${phrase}`))
