<!-- md-viz:start:hero -->
![DH InstantQuote — 변압기 견적 예시 화면. 요청 사양 한 줄에서 설계 · 자재 · 견적 · 납기까지 한 화면으로 봅니다. 모든 값은 샘플입니다](.github/readme/hero.svg)
<!-- md-viz:end:hero -->

# DH InstantQuote

<div align="center">

[![LIVE DEMO · GITHUB PAGES](.github/readme/badge-live-demo.svg)](https://technoetic.github.io/dh-instantquote/)
[![Deploy to GitHub Pages](https://github.com/Technoetic/dh-instantquote/actions/workflows/deploy.yml/badge.svg)](https://github.com/Technoetic/dh-instantquote/actions/workflows/deploy.yml)
[![VERSION · 0.1.0](.github/readme/badge-version.svg)](package.json)

[![SVELTE · 5.56.2](.github/readme/badge-svelte.svg)](package-lock.json)
[![TYPESCRIPT · 5.9.3](.github/readme/badge-typescript.svg)](package-lock.json)
[![VITE · 6.4.6](.github/readme/badge-vite.svg)](package-lock.json)
[![PIXI.JS · 8.19.0 · WEBGL](.github/readme/badge-pixijs.svg)](package-lock.json)
[![ECHARTS · 5.6.0](.github/readme/badge-echarts.svg)](package-lock.json)

[![RFQ PRESETS · 3](.github/readme/badge-rfq-presets.svg)](src/lib/data/rfqPresets.ts)
[![RESULT CARDS · 4](.github/readme/badge-result-cards.svg)](src/lib/cards)
[![DATA · SAMPLE](.github/readme/badge-data-sample.svg)](#-안내)

</div>

변압기 **견적 예시 화면**입니다. 견적 화면의 구상을 보여 주려고 2026년 6월에 만든 공개 예시입니다. 고객사에 넘긴 시스템이 아닙니다.

> 요청 사양 한 줄에서 설계 · 자재 · 견적 · 납기까지, 한 화면으로 봅니다.

미리 적어 둔 견적 요청(RFQ) 세 건의 사양, 자재 구성(BOM), 견적 범위, 납기를 카드 네 장으로 보여 줍니다. 처음에는 데이터센터 예시가 열려 있고, 다른 예시를 고르면 바로 바뀝니다.
요청은 `22.9kV / 2000kVA / 몰드 / AI 데이터센터 / 내진 / 8월 납기`처럼 한 줄로 적혀 있습니다.

- 모든 값은 샘플입니다. 고객의 시스템이나 데이터가 아닙니다.
- 준비된 예시이며 AI를 부르지 않습니다. 구리 지수를 바꾸면 브라우저 안에서 샘플 계산식으로 다시 계산합니다.

<div align="center">

<kbd>예시 보기</kbd>에서 하나 고르기 → <kbd>요청 한 줄</kbd> → ① <kbd>설계사양</kbd> ② <kbd>자재 구성</kbd> ③ <kbd>견적</kbd> ④ <kbd>납기</kbd>

</div>

> [!NOTE]
> **[▶︎ 예시 화면 열기](https://technoetic.github.io/dh-instantquote/)** — `main` 브랜치를 GitHub Pages에 배포한 화면입니다.
> 값은 `src/lib/data/rfqPresets.ts`에 적어 둔 예시 RFQ 3종(데이터센터 · 지하주차장 · 해상용)의 샘플입니다.\
> 화면을 열면 첫 예시의 카드 네 장이 바로 보입니다. '예시 보기'에서 다른 예시를 한 번 누르면 카드가 그 자리에서 바뀝니다. 견적을 구하려고 서버나 AI에 보내는 요청은 없습니다.

**목차** · [💻 화면 구성](#-화면-구성) · [💹 구리 지수와 샘플 계산식](#-구리-지수와-샘플-계산식) · [🔢 RFQ 예시 3종](#-rfq-예시-3종) · [🧱 기술 스택](#-기술-스택) · [🔧 개발과 시험](#-개발과-시험) · [🚀 배포](#-배포) · [📁 저장소 구조](#-저장소-구조) · [📌 안내](#-안내) · [📄 라이선스](#-라이선스)

## 💻 화면 구성

| 카드 | 내용 |
|------|------|
| ① 설계사양 | 사양표 + 몰드 변압기 단면 개념도(WebGL). 냉각 방식과 절연등급에 따라 입자와 색이 달라지는 그림이며, 계산 결과가 아닙니다 |
| ② 자재 구성(BOM) | 권선(구리) · 코어(규소강판) · 에폭시 등 자재 비중 트리맵 |
| ③ 견적 | 견적 범위 + 마진율 게이지 + 구리 지수 슬라이더 + **원가 구성** |
| ④ 납기 시나리오 | 공정별 간트(권선→진공주형→경화→코어적층→총조립→전수시험→출하), 표준/긴급. 그림의 일수는 주 5일로 센 작업일이며 샘플입니다 |

그림 속 값은 글로도 읽을 수 있습니다. 자재 비중과 공정 일정은 화면 낭독기가 읽는 표로, 원가 구성은 막대 아래 목록으로, 마진율은 게이지의 이름으로 넣었습니다. 다른 예시를 고르면 화면 낭독기에 "지하주차장 예시를 보여 줍니다"처럼 알립니다.

**구리 지수 슬라이더** — 견적 카드에서 구리 지수를 움직이면 견적 범위, 마진율,
원가 구성이 바로 다시 계산됩니다. 자재값이 오를 때 마진이 줄어드는 모습을
샘플 계산식으로 보여 줍니다. 이 지수는 실제 구리 시세가 아니며, 시세를 받아 오지도 않습니다.

<!-- md-viz:start:kpi -->
![예시 화면 한눈에 보기: RFQ 예시 3종, 결과 카드 4장, 공정 7단계, 구리 가중치 0.38(가정값, 구리 지수가 1 오르면 마진율 0.38%p 하락), 구리 지수 80–140(100 = 기준), 마진율 게이지 0–14%(경계 4·8%)](.github/readme/kpi.svg)
<!-- md-viz:end:kpi -->

> [!TIP]
> 견적 카드의 구리 지수 슬라이더를 끌어 마진율 게이지 바늘이 8%·4% 경계를 넘게 해 보세요. 경계를 지날 때마다 색이 바뀌고(8% 이상 초록, 4% 이상 앰버, 4% 미만 빨강) 불꽃이 튑니다. 납기 카드는 '표준/긴급' 단추로 간트를 바꿉니다.

### 🎬 첫 화면부터 예시 바꾸기까지

```mermaid
sequenceDiagram
    accTitle: 첫 화면부터 예시 바꾸기까지
    accDescr: 화면을 열면 App이 첫 예시인 데이터센터를 고른 상태로 시작한다. 분석 단계 없이 카드 4장을 바로 그리고, 카드는 0.15초 간격으로 나타난다. 사용자가 다른 예시를 한 번 누르면 RfqBar의 요청 한 줄과 네 카드의 값이 바로 바뀌고, 화면 낭독기에 바뀐 예시를 알린다. 견적 카드의 구리 지수 슬라이더를 움직이면 바로 다시 계산한다.
    actor U as 사용자
    participant R as RfqBar
    participant A as App
    participant C as 결과 카드
    U->>A: 화면 열기
    A->>R: 첫 예시(데이터센터)의 요청 한 줄
    rect rgba(34, 211, 238, 0.12)
        A->>C: ① 설계사양 · 바로
        A->>C: ② 자재 구성 · +0.15초
        A->>C: ③ 견적 · +0.30초
        A->>C: ④ 납기 · +0.45초
    end
    Note over A,C: 간격은 등장 효과이며<br/>계산을 기다리는 시간이 아니다
    U->>R: 다른 예시 누르기(한 번)
    R->>A: onChoose()
    A->>R: 고른 예시의 요청 한 줄
    A->>C: 네 카드의 값이 바로 바뀜
    Note over A: 화면 낭독기에 알림<br/>"지하주차장 예시를 보여 줍니다"
    Note over C: ③의 슬라이더를 움직이면<br/>바로 다시 계산
```

운영체제에서 '움직임 줄이기'를 켜면 카드 네 장이 한 번에 나옵니다. 그림의 움직임과 불꽃도 나오지 않습니다.
켜지 않아도 그림은 처음 나타나거나 값이 바뀐 뒤 5초 안에 움직임을 마치고 멈춥니다. 멈춘 그림은 값이 바뀔 때까지 다시 그리지 않습니다.

## 💹 구리 지수와 샘플 계산식

견적 카드의 숫자는 `src/lib/data/rfqPresets.ts`의 함수 세 개(`adjustMargin` · `adjustQuote` · `costBreakdown`)가 계산합니다. 구리 지수를 $`c`$(80–140, 100 = 기준), 예시의 기준 마진율을 $`m_0`$(%), 견적 범위의 하한과 상한을 $`Q_{\mathrm{low}}`$, $`Q_{\mathrm{high}}`$(만원)로 쓰면 다음과 같습니다. 첫 줄의 $`Q_0`$ 자리에 $`Q_{\mathrm{low}}`$와 $`Q_{\mathrm{high}}`$를 각각 넣습니다.

```math
m(c) = m_0 - 0.38\,(c - 100) \qquad\qquad Q(c) = Q_0\left(1 + 0.38\cdot\frac{c - 100}{100}\right)
```

```math
\bar Q(c) = \frac{Q_{\mathrm{low}} + Q_{\mathrm{high}}}{2}\left(1 + 0.38\cdot\frac{c - 100}{100}\right), \qquad C = \bar Q(c)\left(1 - \frac{m(c)}{100}\right)
```

```math
\text{재료비} = 0.64\,C, \quad \text{가공비} = 0.23\,C, \quad \text{관리비} = 0.13\,C, \quad \text{이익} = \bar Q(c) - C
```

- 마진율은 소수 첫째 자리로, 견적과 원가 항목은 만원 단위로 반올림합니다. 화면에는 `4,820만~5,310만 원`처럼 나옵니다. 반올림하며 생기는 차이는 재료비에 넣어 네 항목을 더하면 합계와 꼭 맞습니다.
- 마진율이 0이 되는 구리 지수(손익분기점)는 $`c^{*} = 100 + m_0 / 0.38`$입니다. 데이터센터 122.1, 지하주차장 123.9, 해상용 118.9입니다. 반올림한 마진율이 처음 −0.1% 이하가 되는 슬라이더 값은 각각 123, 125, 120입니다.

<!-- md-viz:start:margin-line -->
![샘플 계산식으로 그린 구리 지수 80–140에서 예시 3종의 마진율 변화. 지하주차장 16.7→−6.1%, 데이터센터 16.0→−6.8%, 해상용 14.8→−8.0%. 마진율이 0이 되는 구리 지수(손익분기점)는 해상용 118.9, 데이터센터 122.1, 지하주차장 123.9](.github/readme/margin-copper-line.svg)
<!-- md-viz:end:margin-line -->

<!-- md-viz:start:quote-waterfall -->
![데이터센터 예시의 원가 구성(샘플 계산식, 구리 지수 100, 단위 만 원): 재료비 2,970 + 가공비 1,067 + 관리비 603 + 이익 425 = 합계 5,065(견적 중앙값)](.github/readme/quote-waterfall.svg)
<!-- md-viz:end:quote-waterfall -->

> [!WARNING]
> 이 식은 화면에 변화를 보여 주려고 만든 **샘플 계산식**입니다. 실제 시세나 원가와는 맞지 않습니다. 구리 가중치 0.38과 원가 비율(재료비 64% · 가공비 23% · 관리비 13%)은 가정값입니다. 이 화면의 금액을 실제 견적이나 원가 판단에 쓰지 마세요.

## 🔢 RFQ 예시 3종

예시를 고르면 아래 요청 한 줄이 바로 나옵니다.

- **데이터센터** — `22.9kV / 2000kVA / 몰드 / AI 데이터센터 / 내진 / 8월 납기`
- **지하주차장** — `22.9kV / 1000kVA / 몰드 / 지하주차장 / 9월 납기`
- **해상용** — `6.6kV / 1500kVA / 몰드 / 해상플랜트 / 방폭 / 11월 납기`

| 항목(모두 샘플) | 데이터센터 | 지하주차장 | 해상용 |
|---|---|---|---|
| 예시 단추의 설명 | 전기를 많이 쓰는 곳 · 지진에 견디는 설계 | 도심 건물 · 불이 붙어도 스스로 꺼지는 소재 · 기름을 쓰지 않는 방식 | 바다 위 시설 · 폭발을 막고 습기와 진동에 견디는 설계 |
| 1차 전압 · 용량 | 22.9 kV · 2,000 kVA | 22.9 kV · 1,000 kVA | 6.6 kV · 1,500 kVA |
| 형식 · 결선 · 냉각 | 몰드(건식) · Dyn11 · AN/AF | 몰드(건식) · Dyn11 · AN | 몰드(해상용) · Dyn11 · AN/AF |
| 절연등급 · 외함 | F종 (155℃) · IP31 강제냉각 | F종 (155℃) · IP21 | H종 (180℃) · IP56 방식 |
| 옵션 배지 | 내진(지진에 견딤) ·<br/>강제 송풍(AF) · 저소음 | 자기소화성(스스로 꺼짐) ·<br/>저소음 | 방폭(폭발 방지) · 방습 코팅 ·<br/>내진동(진동에 견딤) ·<br/>염해 대응(소금기에 견딤) |
| 자재 비중(BOM, %)<br/>구리 · 규소강판 ·<br/>에폭시 · 절연재 · 외함 | 38 · 27 · 14 · 9 · 12 | 35 · 29 · 15 · 9 · 12 | 36 · 25 · 16 · 10 · 13 |
| 견적 범위 · 샘플<br/>(구리 지수 100) | 4,820만~5,310만 원 | 2,680만~2,960만 원 | 4,150만~4,720만 원 |
| 마진율 · 샘플,<br/>손익분기<br/>구리 지수 | 8.4% · 122.1 | 9.1% · 123.9 | 7.2% · 118.9 |
| 납기 · 샘플<br/>표준 / 긴급 | 25일 (5주) / 15일 (3주) | 20일 (4주) / 10일 (2주) | 30일 (6주) / 15일 (3주) |

<sub>납기의 일수는 간트에서 마지막 공정이 끝나는 날이고, 괄호 안 주 수는 카드의 단추에 적힌 값입니다. 그림의 일수는 주 5일로 센 작업일이며 샘플입니다. 그래서 일수는 주 수에 5를 곱한 값과 같습니다.</sub>

![예시 3종의 공정 종료일(샘플): 데이터센터 표준 25일·긴급 15일, 지하주차장 표준 20일·긴급 10일, 해상용 표준 30일·긴급 15일](.github/readme/leadtime-bar.svg)

<details open>
<summary><strong>📊 예시 비교 갤러리 · 그림 4장</strong></summary>

**🧭 예시 3종 비교** <sub>축마다 세 예시 중 최댓값을 100으로 환산했습니다. 정확한 값은 위 표에 있습니다.</sub>

![예시 3종 비교 레이더(샘플): 용량, 1차 전압, 절연 온도, 옵션 수, 견적 중앙값, 기준 마진율, 표준 납기를 축마다 최댓값 100으로 환산. 데이터센터는 용량·견적 중앙값, 해상용은 절연 온도·옵션 수·표준 납기, 지하주차장은 기준 마진율이 가장 크다. 1차 전압은 데이터센터와 지하주차장이 22.9kV로 같다](.github/readme/preset-radar.svg)

**🔩 자재 구성(BOM) 비중** <sub>카드 ②에 나오는 비중(%)입니다. 각 행의 합은 100입니다.</sub>

![자재 구성(BOM) 비중 히트맵(%, 샘플, 열 순서: 권선(구리), 코어(규소강판), 에폭시 수지, 절연재, 외함·부속): 데이터센터 38·27·14·9·12, 지하주차장 35·29·15·9·12, 해상용 36·25·16·10·13](.github/readme/bom-heatmap.svg)

**📅 데이터센터 · 표준 / 긴급 간트** <sub>칸 하나가 작업일 하루입니다. 같은 25일 눈금으로 위아래에 그려, 긴급이 10일 먼저 끝나는 것이 보입니다. 지하주차장도 10일, 해상용은 15일 짧습니다.</sub>

![데이터센터 표준 간트(샘플): 권선 1–7일, 진공주형 8–11일, 경화 12–14일, 코어적층 8–13일, 총조립 16–21일, 전수시험 22–24일, 출하 25일](.github/readme/leadtime-standard.svg)

![데이터센터 긴급 간트(샘플): 권선 1–4일, 진공주형 5–7일, 경화 8–9일, 코어적층 5–8일, 총조립 10–12일, 전수시험 13–14일, 출하 15일](.github/readme/leadtime-rush.svg)

</details>

## 🧱 기술 스택

Vite · Svelte 5 · TypeScript · PixiJS 8 (WebGL) · ECharts 5

| 패키지 | 범위 | 잠금 | 쓰는 곳 |
|---|---|---|---|
| `svelte` | ^5.0.0 | 5.56.2 | 화면 컴포넌트 (runes: `$state` · `$derived` · `$effect`) |
| `pixi.js` | ^8.2.0 | 8.19.0 | 변압기 단면 개념도 · 마진율 게이지 (`src/lib/viz`) |
| `echarts` | ^5.5.0 | 5.6.0 | 자재 비중 트리맵 · 납기 간트 (`echarts/core`에 필요한 차트만 등록) |
| `vite` | ^6.4.6 | 6.4.6 | 개발 서버 · 빌드 (`base: './'`) |
| `@sveltejs/vite-plugin-svelte` | ^5.1.1 | 5.1.1 | Vite에서 Svelte 컴파일 |
| `typescript` | ^5.5.0 | 5.9.3 | `tsconfig.json`의 `strict` 설정 · 빌드는 타입 검사 없이 변환 |
| `svelte-check` | ^4.0.0 | 4.6.0 | 타입 검사 (`npm run check`. 배포 워크플로도 시험 전에 돌립니다) |

<sub>범위는 `package.json`에 적힌 버전 범위, 잠금은 `package-lock.json`에 고정된 설치 버전입니다.</sub>

모듈 구조는 앱 뼈대와 데이터(위), 결과 카드와 그리기 모듈(아래) 두 장으로 나눠 그렸습니다.

```mermaid
flowchart TB
    accTitle: 모듈 구조 1 · 앱 뼈대와 데이터
    accDescr: main.ts가 App.svelte를 띄운다. App은 안내문을 보여 주고 Header와 RfqBar를 그리며, 결과 카드 4종을 import()로 나눠 불러온다. chooser.svelte.ts는 고른 예시와 화면 낭독기에 알릴 말을 갖고 있다. chooser.svelte.ts · RfqBar와 카드 중 QuoteCard는 rfqPresets.ts의 데이터나 계산 함수를 쓴다(타입만 가져오는 import와 금액 표기 함수 format.ts는 생략).
    MAIN["main.ts<br/>mount(App)"]:::entry --> APP["App.svelte<br/>안내문<br/>카드 배치"]:::core
    APP --> HDR["Header.svelte<br/>샘플 표시<br/>설명 · 소스 링크"]:::ui
    APP --> RFQ["RfqBar.svelte<br/>예시 보기<br/>단추 세 개 · 요청 한 줄"]:::ui
    APP --> CHO["chooser.svelte.ts<br/>고른 예시<br/>낭독기에 알릴 말"]:::ui
    APP -. "import()" .-> CARDS["결과 카드 4종<br/>별도 청크"]:::card
    CHO & RFQ --> DATA[("rfqPresets.ts<br/>예시 3종<br/>샘플 계산식<br/>원가 구성")]:::data
    CARDS -- "QuoteCard" --> DATA
    classDef entry fill:#131621,stroke:#94a3b8,color:#f8fafc,stroke-width:2px
    classDef core fill:#083344,stroke:#00f5d4,color:#ccfbf1,stroke-width:3px
    classDef ui fill:#0c1f3a,stroke:#38bdf8,color:#e0f2fe,stroke-width:2px
    classDef card fill:#500724,stroke:#ff2e93,color:#fce7f3,stroke-width:2px
    classDef data fill:#451a03,stroke:#ffbb54,color:#fef3c7,stroke-width:2px
```

```mermaid
flowchart TB
    accTitle: 모듈 구조 2 · 결과 카드와 그리기 모듈
    accDescr: 카드마다 그리기 모듈을 하나씩 쓴다. BomCard와 LeadtimeCard는 각각 bomChart.ts와 leadtimeChart.ts(그림 설정)를 거쳐 echartsCore.ts(ECharts 5)를, SpecCard와 QuoteCard는 각각 transformerCutaway.ts와 marginGauge.ts(PixiJS 8)를 쓴다. 두 PixiJS 모듈은 cockpitBackdrop.ts 배경을 함께 쓴다.
    SPEC["SpecCard<br/>① 설계사양"]:::card --> CUT["transformerCutaway.ts"]:::pixi
    QUOTE["QuoteCard<br/>③ 견적"]:::card --> GAUGE["marginGauge.ts"]:::pixi
    BOM["BomCard<br/>② 자재 구성"]:::card --> BCH["bomChart.ts<br/>트리맵 설정"]:::chart
    LEAD["LeadtimeCard<br/>④ 납기"]:::card --> LCH["leadtimeChart.ts<br/>간트 설정"]:::chart
    BCH & LCH --> EC["echartsCore.ts<br/>Treemap<br/>Custom<br/>Canvas"]:::chart
    CUT & GAUGE --> BACK["cockpitBackdrop.ts<br/>배경 그리기<br/>격자 · 스캔라인"]:::pixi
    CUT & GAUGE & BACK --> PIXI{{"PixiJS 8"}}:::lib
    EC --> ECH{{"ECharts 5"}}:::lib
    classDef card fill:#500724,stroke:#ff2e93,color:#fce7f3,stroke-width:2px
    classDef pixi fill:#2e1065,stroke:#c084fc,color:#f3e8ff,stroke-width:2px
    classDef chart fill:#1a2e05,stroke:#c8ff00,color:#ecfccb,stroke-width:2px
    classDef lib fill:#131621,stroke:#c8ff00,color:#f8fafc,stroke-width:2px
```

## 🔧 개발과 시험

```bash
npm ci            # package-lock.json 그대로 설치
npm run dev       # http://localhost:5173
npm run check     # 타입 검사
npm test          # 문구 · 계산식 · 그림 · 빌드 결과 시험
npm run build     # 정적 빌드 → dist/
npm run preview   # 빌드 결과 미리보기 → http://localhost:4173
```

시험은 Node에 들어 있는 실행기(`node --test`)로 돌립니다. 시험용 패키지를 따로 설치하지 않고, 브라우저도 띄우지 않습니다.

| 시험 파일 | 확인하는 것 |
|---|---|
| `tests/wording.test.mjs` | 안내문이 소스에 그대로 있는지, 사실과 다른 옛 문구 · 어려운 낱말 · 옛 금액 표기가 소스 · README · README 그림에 없는지, 12px보다 작은 글자가 없는지 |
| `tests/screen.test.mjs` | HTML로 그린 화면에서 첫 예시가 열려 있고 고르면 바로 바뀌는지, 금액 · 비중 · 납기에 '샘플' 표시가 붙는지, 제목 단계와 그림의 이름 · 글로 된 값이 있는지, 구리 지수 눈금이 제자리인지 |
| `tests/charts.test.mjs` | 차트를 SVG로 그려 글자가 12px 이상이고, 폭 288~620px 카드에서 잘리거나 겹치지 않는지, 자재 이름과 칸 색의 대비가 4.5:1 이상인지 |
| `tests/motion.test.mjs` | 단면 개념도와 게이지가 5초 안에 멈추고 그 뒤로 다시 그리지 않는지, 값이 바뀌면 다시 움직였다가 멈추는지, 움직임 줄이기에서는 처음부터 멈춰 있는지 |
| `tests/presets.test.mjs` | 예시 3종의 값과 샘플 계산식(자재 비중 합계, 기준 지수의 값, 원가 합계, 손익분기점), 납기의 일수가 주 수에 5를 곱한 값이고 공정의 앞뒤가 맞는지, 위 표의 숫자가 데이터와 같은지 |
| `tests/build.test.mjs` | 빌드 결과에 안내문이 들어 있고 옛 문구가 없는지, 배포 워크플로가 타입 검사 · 시험 · 빌드를 차례로 돌리는지 |

> [!IMPORTANT]
> 배포 워크플로는 **Node 24**에서 `npm ci` → `npm run check` → `npm test` → `npm run build` 순서로 돌립니다. 같은 결과를 보려면 Node 24를 쓰세요. 시험이 TypeScript 파일을 그대로 읽으므로 `npm test`에는 Node 22.18 이상이 필요합니다.

## 🚀 배포

```mermaid
---
config:
  flowchart:
    wrappingWidth: 240
---
flowchart TB
    accTitle: 시험과 GitHub Pages 배포 흐름
    accDescr: main 브랜치 push, 수동 실행, 풀 리퀘스트가 GitHub Actions의 build 작업을 시작한다. build 작업은 Node 24에서 npm ci, npm run check, npm test, npm run build를 차례로 돌린다. main 브랜치에서 돌린 결과만 dist를 올리고 deploy 작업이 GitHub Pages에 배포한다. 풀 리퀘스트는 타입 검사, 시험, 빌드까지만 하고 끝난다.
    PUSH(["git push → main<br/>또는 수동 실행"]):::src --> BUILD
    PR(["풀 리퀘스트"]):::src --> BUILD
    BUILD["build 작업<br/>Node 24<br/>npm ci<br/>npm run check<br/>npm test<br/>npm run build"]:::cyan
    BUILD -- "main" --> DEPLOY["deploy 작업<br/>dist/를 Pages에 배포"]:::lime
    BUILD -- "풀 리퀘스트" --> CHECK(["배포 없이 끝"]):::src
    DEPLOY --> LIVE(["technoetic.github.io<br/>/dh-instantquote"]):::amber
    classDef src fill:#131621,stroke:#94a3b8,color:#f8fafc,stroke-width:2px
    classDef cyan fill:#083344,stroke:#00f5d4,color:#ccfbf1,stroke-width:2px
    classDef lime fill:#1a2e05,stroke:#c8ff00,color:#ecfccb,stroke-width:3px
    classDef amber fill:#451a03,stroke:#ffbb54,color:#fef3c7,stroke-width:2px
```

- 타입 검사나 시험, 빌드가 실패하면 배포하지 않습니다.
- 액션은 모두 커밋 SHA로 고정했습니다. 배포 권한(`pages: write` · `id-token: write`)은 deploy 작업에만 줍니다.

> [!CAUTION]
> `main`에 push하면 타입 검사, 시험, 빌드를 거쳐 GitHub Pages가 다시 배포됩니다(`.github/workflows/deploy.yml`). 같은 브랜치에서 진행 중이던 실행은 취소되고 새 실행이 이어받습니다(`cancel-in-progress: true`). 공개 화면을 바로 바꾸고 싶지 않다면 다른 브랜치에서 작업하세요.

## 📁 저장소 구조

<!-- md-viz:start:repo-tree -->
```text
dh-instantquote/                       ← Vite + Svelte 5 정적 웹앱 (GitHub Pages 배포)
├── .github/                           ← GitHub Actions 설정
│   └── workflows/                     ← 워크플로 정의
│       └── deploy.yml                 ← 타입 검사 · 시험 · 빌드(Node 24) → main만 Pages 배포
├── src/                               ← 앱 소스
│   ├── lib/                           ← 화면 컴포넌트 · 데이터 · 그리기 모듈
│   │   ├── cards/                     ← 결과 카드 4종 (import()로 나뉜 청크)
│   │   │   ├── BomCard.svelte         ← 자재 비중 트리맵 (ECharts)
│   │   │   ├── LeadtimeCard.svelte    ← 납기 간트 · 표준/긴급 단추 (ECharts)
│   │   │   ├── QuoteCard.svelte       ← 견적 범위 · 마진율 게이지 · 구리 지수 슬라이더 · 원가 구성
│   │   │   └── SpecCard.svelte        ← 변압기 단면 개념도 (PixiJS) + 사양표
│   │   ├── data/                      ← 샘플 데이터
│   │   │   └── rfqPresets.ts          ← RFQ 예시 3종 · 샘플 계산식 · 원가 구성
│   │   ├── viz/                       ← PixiJS · ECharts 그리기 모듈
│   │   │   ├── bomChart.ts            ← 자재 비중 트리맵 설정
│   │   │   ├── cockpitBackdrop.ts     ← 격자 · 스캔라인 배경 (PixiJS 공용)
│   │   │   ├── echartsCore.ts         ← ECharts 필요한 차트만 등록
│   │   │   ├── leadtimeChart.ts       ← 납기 간트 설정
│   │   │   ├── marginGauge.ts         ← 마진율 게이지 (0–14%, 경계 4·8%)
│   │   │   └── transformerCutaway.ts  ← 몰드 변압기 단면 개념도
│   │   ├── chooser.svelte.ts          ← 고른 예시와 화면 낭독기에 알릴 말
│   │   ├── format.ts                  ← 금액 표기 (4,820만 · 5,065만 원)
│   │   ├── Header.svelte              ← 상단 바 · 페이지 이름 · 샘플 표시 · 설명과 소스 링크
│   │   └── RfqBar.svelte              ← 예시 보기(단추 세 개) · 요청 한 줄
│   ├── app.css                        ← 색 변수 · 공용 카드 스타일 · 움직임 줄이기
│   ├── App.svelte                     ← 안내문 · 화면 조립 · 카드 배치
│   └── main.ts                        ← 앱 진입점 (mount)
├── tests/                             ← Node 내장 실행기로 돌리는 시험
│   ├── build.test.mjs                 ← 빌드 결과의 안내문과 제목 · 배포 순서
│   ├── charts.test.mjs                ← 차트 글자의 크기 · 겹침 · 대비
│   ├── motion.test.mjs                ← 그림이 5초 안에 멈추는지
│   ├── presets.test.mjs               ← 예시 값 · 샘플 계산식 · README 표
│   ├── screen.test.mjs                ← 첫 화면 · 예시 바꾸기 · 샘플 표시 · 접근성
│   ├── texts.mjs                      ← 시험이 함께 쓰는 안내문과 옛 문구 목록
│   └── wording.test.mjs               ← 안내문 · 옛 문구 · 글자 크기
├── .gitignore                         ← 빌드 산출물 · 비공개 자료 제외
├── index.html                         ← HTML 뼈대 · 공유 정보 · 웹폰트
├── LICENSE                            ← MIT 라이선스
├── package-lock.json                  ← 의존성 잠금 (lockfileVersion 3)
├── package.json                       ← dev · build · preview · check · test 스크립트와 의존성
├── README.md                          ← 이 문서
├── svelte.config.js                   ← Svelte 전처리 설정
├── tsconfig.json                      ← TypeScript 설정 (strict)
└── vite.config.ts                     ← Vite 설정 (base './')
```
<!-- md-viz:end:repo-tree -->

<sub>README 그림 폴더 `.github/readme/`(SVG)는 트리에서 뺐습니다.</sub>

## 📌 안내

견적 화면의 구상을 보여 주려고 만든 예시 화면이며, 실제 견적 시스템이 아닙니다. 고객사에 넘긴 시스템도 아닙니다.
표시되는 값은 모두 샘플입니다. 고객의 시스템이나 데이터를 옮긴 것이 아닙니다.
화면이 다른 곳에서 받아 오는 것은 글꼴뿐입니다(Pretendard는 jsDelivr, JetBrains Mono는 Google Fonts).
WebGL 미지원 환경에서는 일부 시각화가 제한될 수 있습니다.

## 📄 라이선스

[MIT 라이선스](LICENSE)로 공개합니다. Copyright (c) 2026 Technoetic.
함께 쓰는 라이브러리와 글꼴은 각자의 라이선스를 따릅니다.

---

<sub>README 그림은 [md-viz](https://github.com/Technoetic/md-viz)의 무설치 Python 표준 라이브러리 생성기(`badge.py` · `svg_chart.py` · `tree_gen.py`)로 만들고, 눈금 · 글자 대비 · 라벨 형식 · 손익분기점 표시 등은 따로 손봤습니다. 그림의 수치는 `src/` 코드(`rfqPresets.ts` 함수 실행 포함)와 `package-lock.json`에서 뽑거나 그 값으로 계산했습니다.</sub>
