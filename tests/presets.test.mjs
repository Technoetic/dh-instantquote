// 예시 세 건의 값과 샘플 계산식을 확인한다. Node가 TypeScript 파일을 그대로 읽는다
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { COPPER_WEIGHT, RFQ_PRESETS, adjustMargin, adjustQuote, costBreakdown } from '../src/lib/data/rfqPresets.ts'
import { man, won } from '../src/lib/format.ts'
import { read } from './texts.mjs'

const INDEXES = Array.from({ length: 140 - 80 + 1 }, (_, i) => 80 + i)   // 슬라이더 범위
const lastDay = (stages) => Math.max(...stages.map((s) => s.start + s.days))
const breakEven = (quote) => 100 + quote.marginPct / COPPER_WEIGHT

test('예시는 세 건이고 이름이 서로 다르다', () => {
  assert.equal(RFQ_PRESETS.length, 3)
  assert.equal(new Set(RFQ_PRESETS.map((p) => p.key)).size, 3)
  assert.equal(new Set(RFQ_PRESETS.map((p) => p.chip)).size, 3)
})

test('금액은 포트폴리오와 같은 꼴로 쓴다', () => {
  const [first] = RFQ_PRESETS
  assert.equal(`${man(first.quote.low)}~${won(first.quote.high)}`, '4,820만~5,310만 원')
  assert.equal(won(5065.4), '5,065만 원')
  assert.equal(won(-344), '-344만 원')
  assert.equal(won(-0.2), '0만 원')
})

for (const { chip, rfqLine, subtitle, bom, quote, leadtime } of RFQ_PRESETS) {
  test(`${chip}: 자재 비중을 더하면 100이다`, () => {
    assert.equal(bom.reduce((sum, node) => sum + node.value, 0), 100)
  })

  test(`${chip}: 요청 한 줄과 쉬운 설명이 비어 있지 않다`, () => {
    assert.ok(rfqLine.length > 20 && subtitle.length > 10)
    assert.ok(read('README.md').includes(subtitle), `README에 없다: ${subtitle}`)
  })

  test(`${chip}: 구리 지수 100이면 기준 견적 범위와 마진율이 그대로 나온다`, () => {
    assert.deepEqual(adjustQuote(quote.low, quote.high, 100), [quote.low, quote.high])
    assert.equal(adjustMargin(quote.marginPct, 100), quote.marginPct)
  })

  test(`${chip}: 원가와 이익을 더하면 합계이고, 합계는 견적 범위의 가운데다`, () => {
    for (const index of INDEXES) {
      const { steps, total } = costBreakdown(quote, index)
      const [low, high] = adjustQuote(quote.low, quote.high, index)
      const sum = steps.reduce((all, step) => all + step.value, 0)
      assert.deepEqual(steps.map((step) => step.name), ['재료비', '가공비', '관리비', '이익'])
      assert.equal(sum, total, `지수 ${index}: 항목 합 ${sum}, 합계 ${total}`)   // 화면에서 더해 봐도 맞는다
      assert.ok(Math.abs((low + high) / 2 - total) <= 1, `지수 ${index}: 가운데 ${(low + high) / 2}, 합계 ${total}`)
    }
  })

  test(`${chip}: 구리 지수가 오르면 마진율은 내려가고 견적 범위는 올라간다`, () => {
    for (const index of INDEXES.slice(1)) {
      assert.ok(adjustMargin(quote.marginPct, index) < adjustMargin(quote.marginPct, index - 1), `지수 ${index}: 마진율`)
      const before = adjustQuote(quote.low, quote.high, index - 1)
      const after = adjustQuote(quote.low, quote.high, index)
      assert.ok(after[0] > before[0] && after[1] > before[1], `지수 ${index}: 견적 범위`)
    }
  })

  test(`${chip}: 손익분기 지수에서 이익이 0이고 그 앞뒤에서 부호가 바뀐다`, () => {
    const profit = (index) => costBreakdown(quote, index).steps.at(-1).value
    const even = breakEven(quote)
    assert.ok(even > 100 && even < 140)
    assert.equal(Math.abs(profit(even)), 0)
    assert.ok(profit(even - 1) > 0)
    assert.ok(profit(even + 1) < 0)
  })

  test(`${chip}: 긴급 납기가 표준보다 짧고 마지막 공정은 출하다`, () => {
    for (const stages of [leadtime.standard, leadtime.rush]) {
      assert.equal(stages.at(-1).name, '출하')
      assert.equal(stages.at(-1).start + stages.at(-1).days, lastDay(stages))
      assert.ok(stages.every((s) => s.start >= 0 && s.days > 0))
    }
    assert.ok(lastDay(leadtime.rush) < lastDay(leadtime.standard))
    assert.ok(leadtime.rushWeeks < leadtime.standardWeeks)
  })

  test(`${chip}: README 표의 값이 데이터와 같다`, () => {
    const readme = read('README.md')
    for (const shown of [
      `- **${chip}** — \`${rfqLine}\``,
      `| ${bom.map((node) => node.value).join(' · ')} |`,
      `| ${man(quote.low)}~${won(quote.high)} |`,
      `| ${quote.marginPct}% · ${breakEven(quote).toFixed(1)} |`,
      `| ${lastDay(leadtime.standard)}일 (${leadtime.standardWeeks}주) / ${lastDay(leadtime.rush)}일 (${leadtime.rushWeeks}주) |`,
    ]) assert.ok(readme.includes(shown), `README에 없다: ${shown}`)
  })
}
