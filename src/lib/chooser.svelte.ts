import { RFQ_PRESETS } from './data/rfqPresets'

/** 고른 예시와 화면 낭독기에 알릴 말. 처음에는 첫 예시가 열려 있고 알릴 말은 없다. */
export function createChooser() {
  let preset = $state.raw(RFQ_PRESETS[0])
  let message = $state('')

  return {
    get preset() { return preset },
    get message() { return message },
    choose(key: string) {
      const next = RFQ_PRESETS.find(p => p.key === key)
      if (!next || next === preset) return
      preset = next
      message = `${next.chip} 예시를 보여 줍니다`
    },
  }
}
