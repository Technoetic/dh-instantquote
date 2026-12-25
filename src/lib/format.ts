/** 만원 단위 금액을 '4,820만'처럼 쓴다. */
export const man = (v: number) => `${(Math.round(v) || 0).toLocaleString('ko-KR')}만`   // 0 근처에서 '-0만'이 되지 않게

/** '5,065만 원' */
export const won = (v: number) => `${man(v)} 원`
