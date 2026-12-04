<!-- md-viz:start:hero -->
![DH InstantQuote — RFQ 한 줄이면 설계사양·BOM·견적·납기가 한 화면에](.github/readme/hero.svg)
<!-- md-viz:end:hero -->

# DH InstantQuote

<div align="center">

[![LIVE DEMO · GITHUB PAGES](.github/readme/badge-live-demo.svg)](https://technoetic.github.io/dh-instantquote/)
[![Deploy to GitHub Pages](https://github.com/Technoetic/dh-instantquote/actions/workflows/deploy.yml/badge.svg)](https://github.com/Technoetic/dh-instantquote/actions/workflows/deploy.yml)
[![VERSION · 0.1.0](.github/readme/badge-version.svg)](package.json)

[![SVELTE · 5.56.2](.github/readme/badge-svelte.svg)](package-lock.json)
[![TYPESCRIPT · 5.9.3](.github/readme/badge-typescript.svg)](package-lock.json)
[![VITE · 5.4.21](.github/readme/badge-vite.svg)](package-lock.json)
[![PIXI.JS · 8.19.0 · WEBGL](.github/readme/badge-pixijs.svg)](package-lock.json)
[![ECHARTS · 5.6.0](.github/readme/badge-echarts.svg)](package-lock.json)

[![RFQ PRESETS · 3](.github/readme/badge-rfq-presets.svg)](src/lib/data/rfqPresets.ts)
[![RESULT CARDS · 4](.github/readme/badge-result-cards.svg)](src/lib/cards)
[![DATA · SAMPLE](.github/readme/badge-data-sample.svg)](#-안내)

</div>

변압기 제조사를 위한 **AI 견적 엔진** 컨셉 데모.

> RFQ 한 줄이면 — 설계사양 · BOM · 견적 · 납기가 한 화면에.

고객의 사양 요구(`22.9kV / 2000kVA / 몰드 / 데이터센터 / 내진 / 8월 납기`)를
입력하면, AI가 설계사양·자재구성·견적 레인지·납기 시나리오를 즉시 풀어내는
견적 전처리 레이어의 PoC입니다.

<div align="center">

<kbd>예시 RFQ 클릭</kbd> → <kbd>자동 타이핑</kbd> → <kbd>AI 분석 ▶︎</kbd> → ① <kbd>설계사양</kbd> ② <kbd>BOM</kbd> ③ <kbd>견적</kbd> ④ <kbd>납기</kbd>

</div>

> [!NOTE]
> **[▶︎ 라이브 데모 열기](https://technoetic.github.io/dh-instantquote/)** — `main` 브랜치를 GitHub Pages에 배포한 화면입니다.
> 화면의 결과는 `src/lib/data/rfqPresets.ts`에 담긴 예시 RFQ 3종(데이터센터 · 지하주차장 · 해상용)의 샘플 데이터입니다.\
> 'AI 분석 ▶︎'을 누르면 0.9초 분석 연출 뒤 카드가 차례로 나타납니다. 헤더의 응답 시간은 138–149ms 사이를 오가는 표시용 값으로, 실제 측정값이 아닙니다.

**목차** · [💻 화면 구성](#-화면-구성) · [💹 구리 시세와 견적 모델](#-구리-시세와-견적-모델) · [🔢 RFQ 예시 3종](#-rfq-예시-3종) · [🧱 기술 스택](#-기술-스택) · [🔧 개발](#-개발) · [🚀 배포](#-배포) · [📁 저장소 구조](#-저장소-구조) · [📌 안내](#-안내)

## 💻 화면 구성

| 카드 | 내용 |
|------|------|
| ① 설계사양 | 사양에 맞춰 통전·발열하는 변압기 단면도(WebGL) + 사양표 |
| ② BOM 자재 구성 | 권선(구리)/코어(규소강판)/에폭시 등 자재 비중 트리맵 |
| ③ 견적 레인지 | 견적 KPI + 마진 게이지 + 구리 시세 슬라이더 + **원가 산출 분해** |
| ④ 납기 시나리오 | 공정별 간트(권선→주형→경화→조립→전수시험→출하), 표준/긴급 |

**핵심 인터랙션** — 견적 카드의 *구리 시세 슬라이더*를 움직이면 재료비가
실시간으로 변하며 마진이 잠식되는 과정을 보여줍니다. 원자재 변동이 박한
마진을 어떻게 위협하는지를 시각화한 "견적 안전망"입니다.

<!-- md-viz:start:kpi -->
![데모 한눈에 보기: RFQ 예시 3종, 결과 카드 4장, 공정 7단계, 구리 가중치 0.38(구리 시세 1% 오르면 마진율 0.38%p 하락), 구리 지수 80–140(100 = 현재), 마진 게이지 0–14%(경계 4·8%)](.github/readme/kpi.svg)
<!-- md-viz:end:kpi -->

> [!TIP]
> 견적 카드의 구리 시세 슬라이더를 끌어 마진 게이지 바늘이 8%·4% 경계를 넘게 해 보세요. 경계를 지날 때마다 색이 바뀌고(8% 이상 초록, 4% 이상 앰버, 4% 미만 빨강) 불꽃이 튑니다. 납기 카드는 '표준/긴급' 토글로 간트를 바꿉니다.

### 🎬 예시 선택부터 카드 4장까지

```mermaid
sequenceDiagram
    accTitle: 예시 RFQ 클릭부터 결과 카드 4장까지
    accDescr: 사용자가 예시 RFQ를 고르면 RfqBar가 RFQ 한 줄을 22ms마다 한 글자씩 타이핑한다. 타이핑이 끝나 AI 분석 버튼을 누르면 RfqBar가 App의 onAnalyze()를 부르고, App이 0.9초 동안 분석 상태를 켜는 사이 RfqBar가 진행 막대를 보인다. 이어서 결과 카드 4장이 0.45초 간격으로 나타나고, ③ 견적 카드의 슬라이더를 움직이면 바로 다시 계산된다.
    actor U as 사용자
    participant R as RfqBar
    participant A as App
    participant C as 결과 카드
    U->>R: 예시 RFQ 클릭
    Note over R: RFQ 자동 타이핑<br/>22ms마다 한 글자<br/>37–45자 · 0.81–0.99초
    U->>R: AI 분석 ▶︎
    Note over U,R: 타이핑 중에는 버튼이 꺼져 있다
    R->>A: onAnalyze()
    rect rgba(245, 158, 11, 0.14)
        Note over R,A: 분석 연출 0.9초<br/>RfqBar에 진행 막대
    end
    rect rgba(34, 211, 238, 0.12)
        A->>C: ① 설계사양 · 분석 끝 +0.45초
        A->>C: ② BOM · +0.90초
        A->>C: ③ 견적 · +1.35초
        A->>C: ④ 납기 · +1.80초
    end
    Note over C: ③의 슬라이더를 움직이면<br/>바로 다시 계산
```

<!-- md-viz:start:reveal -->
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/readme/flow-reveal.png">
  <img src=".github/readme/flow-reveal.gif" width="760" alt="동작 순서 타임라인(한 칸 0.15초): RFQ 자동 타이핑 0.99초 → AI 분석 연출 0.9초 → 결과 카드 4장이 0.45초 간격으로 등장">
</picture>
<!-- md-viz:end:reveal -->

<sub>1행 RFQ 자동 타이핑(하늘색) · 2행 AI 분석 연출(앰버) · 3–6행 결과 카드 ①–④(시안). 한 칸은 0.15초이고 한 번만 재생됩니다(4.2초). 타이핑 0.99초는 7칸(1.05초)으로 올려 그렸습니다. 데이터센터 예시(45자) 기준이며, 클릭은 타이핑이 끝난 직후로 가정했습니다. 움직임 줄이기 설정에서는 정지 그림이 보입니다.</sub>

## 💹 구리 시세와 견적 모델

견적 카드의 숫자는 `src/lib/data/rfqPresets.ts`의 함수 세 개(`adjustMargin` · `adjustQuote` · `costBreakdown`)가 계산합니다. 구리 시세 슬라이더의 값을 구리 지수 $`c`$(80–140, 100 = 현재), 예시의 기준 마진율을 $`m_0`$(%), 견적 레인지의 하한과 상한을 $`Q_{\mathrm{low}}`$, $`Q_{\mathrm{high}}`$(만원)로 쓰면 다음과 같습니다. 첫 줄의 $`Q_0`$ 자리에 $`Q_{\mathrm{low}}`$와 $`Q_{\mathrm{high}}`$를 각각 넣습니다.

```math
m(c) = m_0 - 0.38\,(c - 100) \qquad\qquad Q(c) = Q_0\left(1 + 0.38\cdot\frac{c - 100}{100}\right)
```

```math
\bar Q(c) = \frac{Q_{\mathrm{low}} + Q_{\mathrm{high}}}{2}\left(1 + 0.38\cdot\frac{c - 100}{100}\right), \qquad C = \bar Q(c)\left(1 - \frac{m(c)}{100}\right)
```

```math
\text{재료비} = 0.64\,C, \quad \text{가공비} = 0.23\,C, \quad \text{관리비} = 0.13\,C, \quad \text{이익} = \bar Q(c) - C
```

- 마진율은 소수 첫째 자리로, 견적과 원가 항목은 만원 단위 정수로 반올림합니다. 화면에는 백만원 단위 소수 한 자리로 나옵니다.
- 마진율이 0이 되는 구리 지수(손익분기점)는 $`c^{*} = 100 + m_0 / 0.38`$입니다. 데이터센터 122.1, 지하주차장 123.9, 해상용 118.9입니다. 반올림한 마진율이 처음 −0.1% 이하가 되는 슬라이더 값은 각각 123, 125, 120입니다.

<!-- md-viz:start:margin-line -->
![구리 지수 80–140에서 예시 3종의 마진율 변화. 지하주차장 16.7→−6.1%, 데이터센터 16.0→−6.8%, 해상용 14.8→−8.0%. 마진율이 0이 되는 구리 지수(손익분기점)는 해상용 118.9, 데이터센터 122.1, 지하주차장 123.9](.github/readme/margin-copper-line.svg)
<!-- md-viz:end:margin-line -->

<!-- md-viz:start:quote-waterfall -->
![데이터센터 예시 원가 분해(구리 지수 100, 단위 백만원): 재료비 29.7 + 가공비 10.7 + 관리비 6.0 + 이익 4.3 = 합계 50.7(견적 레인지 중앙값)](.github/readme/quote-waterfall.svg)
<!-- md-viz:end:quote-waterfall -->

> [!WARNING]
> 구리 민감도는 코드 주석 그대로 "**더미 모델 … 시각화 전용, 물리정확 아님**"입니다. 원가 내부 비율(재료비 64% · 가공비 23% · 관리비 13%)도 변압기 제조 통념으로 둔 가정값입니다. 이 화면의 금액을 실제 견적이나 원가 판단에 쓰지 마세요.

## 🔢 RFQ 예시 3종

예시를 고르면 아래 RFQ 한 줄이 자동으로 타이핑됩니다.

- **데이터센터** — `22.9kV / 2000kVA / 몰드 / AI 데이터센터 / 내진 / 8월 납기`
- **지하주차장** — `22.9kV / 1000kVA / 몰드 / 지하주차장 / 9월 납기`
- **해상용** — `6.6kV / 1500kVA / 몰드 / 해상플랜트 / 방폭 / 11월 납기`

| 항목 | 데이터센터 | 지하주차장 | 해상용 |
|---|---|---|---|
| 예시 카드 설명 | AI 슈퍼사이클 · 고부하 ·<br/>내진 요구 | 도심 빌딩 · 자기소화성 ·<br/>무유증 | 특수환경 ODM · 방폭 ·<br/>방습·내진동 |
| 1차 전압 · 용량 | 22.9 kV · 2,000 kVA | 22.9 kV · 1,000 kVA | 6.6 kV · 1,500 kVA |
| 형식 · 결선 · 냉각 | 몰드(건식) · Dyn11 · AN/AF | 몰드(건식) · Dyn11 · AN | 몰드(해상용) · Dyn11 · AN/AF |
| 절연등급 · 외함 | F종 (155℃) · IP31 강제냉각 | F종 (155℃) · IP21 | H종 (180℃) · IP56 방식 |
| 옵션 배지 | 내진 설계 · AF 강제송풍 ·<br/>저소음 | 자기소화성 · 저소음 | 방폭(Ex) · 방습 코팅 · 내진동 ·<br/>염해 대응 |
| BOM 비중 (%)<br/>구리 · 규소강판 ·<br/>에폭시 · 절연재 · 외함 | 38 · 27 · 14 · 9 · 12 | 35 · 29 · 15 · 9 · 12 | 36 · 25 · 16 · 10 · 13 |
| 견적 레인지<br/>(구리 지수 100) | ₩48.2 ~ 53.1백만 | ₩26.8 ~ 29.6백만 | ₩41.5 ~ 47.2백만 |
| 기준 마진율 ·<br/>손익분기<br/>구리 지수 | 8.4% · 122.1 | 9.1% · 123.9 | 7.2% · 118.9 |
| 납기 표준 / 긴급 | 25일 (5주) / 18일 (3주) | 22일 (4주) / 15일 (2주) | 28일 (6주) / 21일 (3주) |

<sub>납기의 일수는 간트에서 마지막 공정이 끝나는 날이고, 괄호 안 주 수는 카드의 토글 라벨입니다. 모두 샘플 데이터 값 그대로입니다.</sub>

![예시 3종의 공정 종료일: 데이터센터 표준 25일·긴급 18일, 지하주차장 표준 22일·긴급 15일, 해상용 표준 28일·긴급 21일](.github/readme/leadtime-bar.svg)

<details open>
<summary><strong>📊 예시 비교 갤러리 · 그림 4장</strong></summary>

**🧭 예시 3종 프로필** <sub>축마다 세 예시 중 최댓값을 100으로 환산했습니다. 정확한 값은 위 표에 있습니다.</sub>

![예시 3종 프로필 레이더: 용량, 1차 전압, 절연 온도, 옵션 수, 견적 중앙값, 기준 마진율, 표준 납기를 축마다 최댓값 100으로 환산. 데이터센터는 용량·견적 중앙값, 해상용은 절연 온도·옵션 수·표준 납기, 지하주차장은 기준 마진율이 가장 크다. 1차 전압은 데이터센터와 지하주차장이 22.9kV로 같다](.github/readme/preset-radar.svg)

**🔩 BOM 자재 비중** <sub>카드 ②의 '중량/원가 비중(%)'입니다. 각 행의 합은 100입니다.</sub>

![BOM 자재 비중 히트맵(%, 열 순서: 권선(구리), 코어(규소강판), 에폭시 수지, 절연재, 외함·부속): 데이터센터 38·27·14·9·12, 지하주차장 35·29·15·9·12, 해상용 36·25·16·10·13](.github/readme/bom-heatmap.svg)

**📅 데이터센터 · 표준 / 긴급 간트** <sub>칸 하나가 하루입니다. 같은 25일 눈금으로 위아래에 그려, 긴급이 7일 먼저 끝나는 것이 보입니다. 세 예시 모두 긴급이 7일 짧습니다.</sub>

![데이터센터 표준 간트: 권선 1–7일, 진공주형 8–11일, 경화 12–14일, 코어적층 8–13일, 총조립 16–21일, 전수시험 22–24일, 출하 25일](.github/readme/leadtime-standard.svg)

![데이터센터 긴급 간트: 권선 1–5일, 진공주형 6–8일, 경화 9–10일, 코어적층 6–9일, 총조립 12–15일, 전수시험 16–17일, 출하 18일](.github/readme/leadtime-rush.svg)

</details>

## 🧱 기술 스택

Vite · Svelte 5 · TypeScript · PixiJS 8 (WebGL) · ECharts 5

| 패키지 | 범위 | 잠금 | 쓰는 곳 |
|---|---|---|---|
| `svelte` | ^5.0.0 | 5.56.2 | 화면 컴포넌트 (runes: `$state` · `$derived` · `$effect`) |
| `pixi.js` | ^8.2.0 | 8.19.0 | 변압기 단면도 · 마진 게이지 (`src/lib/viz`) |
| `echarts` | ^5.5.0 | 5.6.0 | BOM 트리맵 · 납기 간트 (`echarts/core`에 필요한 차트만 등록) |
| `vite` | ^5.4.0 | 5.4.21 | 개발 서버 · 빌드 (`base: './'`) |
| `@sveltejs/vite-plugin-svelte` | ^4.0.0 | 4.0.4 | Vite에서 Svelte 컴파일 |
| `typescript` | ^5.5.0 | 5.9.3 | `tsconfig.json`의 `strict` 설정 · 빌드는 타입 검사 없이 변환 |
| `svelte-check` | ^4.0.0 | 4.6.0 | 설치되어 있으나 `package.json` 스크립트에서는 부르지 않음 |

<sub>범위는 `package.json`에 적힌 버전 범위, 잠금은 `package-lock.json`에 고정된 설치 버전입니다.</sub>

모듈 구조는 앱 뼈대와 데이터(위), 결과 카드와 그리기 모듈(아래) 두 장으로 나눠 그렸습니다.

```mermaid
flowchart TB
    accTitle: 모듈 구조 1 · 앱 뼈대와 데이터
    accDescr: main.ts가 App.svelte를 띄운다. App은 Header와 RfqBar를 그리고 결과 카드 4종을 import()로 나눠 불러온다. App · RfqBar와 카드 중 BomCard · QuoteCard는 rfqPresets.ts의 데이터나 계산 함수를 쓴다(타입만 가져오는 import는 생략).
    MAIN["main.ts<br/>mount(App)"]:::entry --> APP["App.svelte<br/>선택 · 분석<br/>순차 등장"]:::core
    APP --> HDR["Header.svelte<br/>DEMO 표시"]:::ui
    APP --> RFQ["RfqBar.svelte<br/>예시 RFQ 카드<br/>자동 타이핑"]:::ui
    APP -. "import()" .-> CARDS["결과 카드 4종<br/>별도 청크"]:::card
    APP & RFQ --> DATA[("rfqPresets.ts<br/>예시 3종<br/>구리 모델<br/>원가 분해")]:::data
    CARDS -- "BomCard · QuoteCard" --> DATA
    classDef entry fill:#131621,stroke:#94a3b8,color:#f8fafc,stroke-width:2px
    classDef core fill:#083344,stroke:#00f5d4,color:#ccfbf1,stroke-width:3px
    classDef ui fill:#0c1f3a,stroke:#38bdf8,color:#e0f2fe,stroke-width:2px
    classDef card fill:#500724,stroke:#ff2e93,color:#fce7f3,stroke-width:2px
    classDef data fill:#451a03,stroke:#ffbb54,color:#fef3c7,stroke-width:2px
```

```mermaid
flowchart TB
    accTitle: 모듈 구조 2 · 결과 카드와 그리기 모듈
    accDescr: 카드마다 그리기 모듈을 하나씩 쓴다. BomCard와 LeadtimeCard는 echartsCore.ts(ECharts 5)를, SpecCard와 QuoteCard는 각각 transformerCutaway.ts와 marginGauge.ts(PixiJS 8)를 쓴다. 두 PixiJS 모듈은 cockpitBackdrop.ts 배경을 함께 쓴다.
    SPEC["SpecCard<br/>① 설계사양"]:::card --> CUT["transformerCutaway.ts"]:::pixi
    QUOTE["QuoteCard<br/>③ 견적"]:::card --> GAUGE["marginGauge.ts"]:::pixi
    BOM["BomCard<br/>② BOM"]:::card --> EC["echartsCore.ts<br/>Treemap<br/>Custom<br/>Canvas"]:::chart
    LEAD["LeadtimeCard<br/>④ 납기"]:::card --> EC
    CUT & GAUGE --> BACK["cockpitBackdrop.ts<br/>배경 그리기<br/>격자 · 스캔라인"]:::pixi
    CUT & GAUGE & BACK --> PIXI{{"PixiJS 8"}}:::lib
    EC --> ECH{{"ECharts 5"}}:::lib
    classDef card fill:#500724,stroke:#ff2e93,color:#fce7f3,stroke-width:2px
    classDef pixi fill:#2e1065,stroke:#c084fc,color:#f3e8ff,stroke-width:2px
    classDef chart fill:#1a2e05,stroke:#c8ff00,color:#ecfccb,stroke-width:2px
    classDef lib fill:#131621,stroke:#c8ff00,color:#f8fafc,stroke-width:2px
```

## 🔧 개발

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # 정적 빌드 → dist/
npm run preview   # 빌드 결과 미리보기
```

> [!IMPORTANT]
> 배포 워크플로는 **Node 20**에서 `npm ci` → `npm run build` 순서로 빌드합니다. 같은 결과를 보려면 Node 20에서 `package-lock.json`(lockfileVersion 3) 그대로 `npm ci`로 설치하세요. `npm run preview`는 포트 **4173**을 씁니다(`package.json`).

## 🚀 배포

```mermaid
---
config:
  flowchart:
    wrappingWidth: 240
---
flowchart TB
    accTitle: GitHub Pages 배포 흐름
    accDescr: main 브랜치 push나 수동 실행이 GitHub Actions를 시작한다. build 작업이 Node 20에서 npm ci와 npm run build를 돌리고 configure-pages로 Pages를 설정한 뒤 dist를 올리면, deploy 작업이 GitHub Pages에 배포한다.
    PUSH(["git push → main<br/>또는 수동 실행"]):::src --> CI
    subgraph CI["GitHub Actions · deploy.yml"]
        direction LR
        BUILD["build 작업<br/>ubuntu-latest<br/>Node 20<br/>npm ci<br/>npm run build<br/>configure-pages@v5<br/>upload-pages-artifact@v3<br/>(dist/)"]:::cyan --> DEPLOY["deploy 작업<br/>deploy-pages@v4"]:::lime
    end
    CI --> LIVE(["technoetic.github.io<br/>/dh-instantquote"]):::amber
    classDef src fill:#131621,stroke:#94a3b8,color:#f8fafc,stroke-width:2px
    classDef cyan fill:#083344,stroke:#00f5d4,color:#ccfbf1,stroke-width:2px
    classDef lime fill:#1a2e05,stroke:#c8ff00,color:#ecfccb,stroke-width:3px
    classDef amber fill:#451a03,stroke:#ffbb54,color:#fef3c7,stroke-width:2px
```

> [!CAUTION]
> `main`에 push하면 곧바로 GitHub Pages가 다시 배포됩니다(`.github/workflows/deploy.yml`의 `on.push.branches: [main]`). 같은 그룹에서 진행 중이던 배포는 취소되므로(`cancel-in-progress: true`), 공개 데모를 바로 바꾸고 싶지 않다면 다른 브랜치에서 작업하세요.

## 📁 저장소 구조

<!-- md-viz:start:repo-tree -->
```text
dh-instantquote/                       ← Vite + Svelte 5 정적 웹앱 (GitHub Pages 배포)
├── .github/                           ← GitHub Actions 배포 설정
│   └── workflows/                     ← 워크플로 정의
│       └── deploy.yml                 ← main push → Node 20 빌드 → Pages 배포
├── src/                               ← 앱 소스
│   ├── lib/                           ← 화면 컴포넌트 · 데이터 · 그리기 모듈
│   │   ├── cards/                     ← 결과 카드 4종 (import()로 나뉜 청크)
│   │   │   ├── BomCard.svelte         ← BOM 트리맵 (ECharts)
│   │   │   ├── LeadtimeCard.svelte    ← 납기 간트 · 표준/긴급 토글 (ECharts)
│   │   │   ├── QuoteCard.svelte       ← 견적 KPI · 마진 게이지 · 구리 시세 슬라이더 · 원가 분해
│   │   │   └── SpecCard.svelte        ← 변압기 단면도 (PixiJS) + 사양표
│   │   ├── data/                      ← 샘플 데이터
│   │   │   └── rfqPresets.ts          ← RFQ 예시 3종 · 구리 민감도 · 원가 분해 계산
│   │   ├── viz/                       ← PixiJS · ECharts 그리기 모듈
│   │   │   ├── cockpitBackdrop.ts     ← 격자 · 스캔라인 배경 (PixiJS 공용)
│   │   │   ├── echartsCore.ts         ← ECharts 필요한 차트만 등록
│   │   │   ├── marginGauge.ts         ← 마진 게이지 (0–14%, 경계 4·8%)
│   │   │   └── transformerCutaway.ts  ← 몰드 변압기 단면 · 통전 애니메이션
│   │   ├── Header.svelte              ← 상단 바 · DEMO 표시
│   │   └── RfqBar.svelte              ← 예시 RFQ 카드 · 자동 타이핑 · AI 분석 버튼
│   ├── app.css                        ← 색 변수 · 공용 카드 스타일 · 움직임 줄이기
│   ├── App.svelte                     ← 화면 조립 · 카드 순차 등장
│   └── main.ts                        ← 앱 진입점 (mount)
├── .gitignore                         ← 빌드 산출물 · 비공개 자료 제외
├── index.html                         ← HTML 뼈대 · 웹폰트
├── package-lock.json                  ← 의존성 잠금 (lockfileVersion 3)
├── package.json                       ← dev · build · preview 스크립트와 의존성
├── README.md                          ← 이 문서
├── svelte.config.js                   ← Svelte 전처리 설정
├── tsconfig.json                      ← TypeScript 설정 (strict)
└── vite.config.ts                     ← Vite 설정 (base './')
```
<!-- md-viz:end:repo-tree -->

<sub>README 그림 폴더 `.github/readme/`(SVG · GIF · PNG)는 트리에서 뺐습니다.</sub>

## 📌 안내

본 데모는 컨셉 전달용 목업입니다. 표시되는 수치는 샘플 데이터이며,
실제 견적은 사내 원가표 연동 시 확정됩니다.
WebGL 미지원 환경에서는 일부 시각화가 제한될 수 있습니다.

---

<sub>README 그림은 [md-viz](https://github.com/Technoetic/md-viz)의 무설치 Python 표준 라이브러리 생성기(`badge.py` · `svg_chart.py` · `gif_anim.py` · `tree_gen.py`)로 만들고, 눈금 · 글자 대비 · 라벨 형식 · 손익분기점 표시 · 한 번 재생 · 정지 그림 등은 따로 손봤습니다. 그림의 수치는 `src/` 코드(`rfqPresets.ts` 함수 실행 포함)와 `package-lock.json`에서 뽑거나 그 값으로 계산했습니다.</sub>
