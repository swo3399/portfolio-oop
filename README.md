# 개인 포트폴리오 객체지향 개선 프로젝트 (Sewan Oh)

기존 정적 HTML 기반 개인 포트폴리오 페이지를 **JavaScript 객체지향 프로그래밍(OOP)** 구조로 리팩터링하고, **한국어/영어(KO/EN) 전환**, **Focus & Track 연관 기술 필터·검색**, **섹션별 독립 펼침/접힘** 기능을 구현한 프로젝트입니다.

- **개선 전 원본 비교 파일**: [`legacy/index.html`](./legacy/index.html)
- **개선 후 실행 파일**: [`index.html`](./index.html)
- **자동 검증 테스트**: [`tests/portfolio.test.js`](./tests/portfolio.test.js)

---

## 1. 어떤 기능을 왜 개선했는가?

### 이전 방식의 한계 (`legacy/index.html`)
기존 포트폴리오 페이지는 프로필 소개, `Focus & Track` 카드 3개, `Skills & Tools` 7개 항목이 모두 HTML 마크업에 정적으로 하드코딩되어 있었습니다.

- **표현과 데이터의 결합**: 한국어/영어 버전을 모두 제공하려면 HTML 파일을 두 벌로 복제하거나 모든 태그의 텍스트를 수동으로 교체해야 했습니다.
- **확장 및 검증 부재**: 새 트랙이나 기술을 추가할 때 HTML 태그 구조를 복사·붙여넣기해야 했고, 필수 설명 누락이나 중복 기술 등록을 막을 규칙이 없었습니다.
- **상호작용 부재**: 관심 트랙과 보유 기술 간의 연관성을 탐색하거나, 원하는 카테고리만 필터링·검색하고 섹션을 접어 보는 기능이 없었습니다.

### 변경한 방식과 구현 방식 선택 이유
브라우저와 GitHub Pages에서 별도 빌드나 백엔드 없이 바로 실행할 수 있도록 **JavaScript(ES6+ 클래스) 기반 페이지 동작 개선 방식**을 선택했습니다.

- **한국어 / 영어 전환 (`KO` ↔ `EN`)**: 같은 콘텐츠 객체가 한국어와 영어 표현을 함께 캡슐화하여, 언어를 바꾸어도 원래 콘텐츠의 의미와 화면 상태(필터·섹션 접힘)가 유지되도록 개선했습니다.
- **콘텐츠 관리 및 규칙 검증**: `TrackCard`, `SkillBadge`, `PortfolioCatalog`가 필수 값 검증과 중복 등록 차단을 담당합니다.
- **탐색 및 화면 상태 관리**: 카테고리 필터, 키워드 검색, 트랙 카드 클릭 연동 필터, 섹션별 독립 펼침/접힘 기능을 상태 객체로 분리했습니다.

---

## 2. 주요 객체의 책임과 협력 구조

| 계층 | 클래스 | 파일 위치 | 주요 상태 (Private Field) | 주요 책임과 규칙 |
| :--- | :--- | :--- | :--- | :--- |
| **값 객체** | `LocalizedText` | `js/models/LocalizedText.js` | `#ko`, `#en` | 한/영 텍스트 쌍 보관. 빈 문자열 생성 거부, 미지원 언어 코드 조회 차단 |
| **도메인** | `TrackCard` | `js/models/TrackCard.js` | `#id`, `#title`, `#description`, `#relatedSkills` | 공통 정보(`id`, 연관 기술)와 다국어 표현(`LocalizedText`) 연결, 방어적 복사 |
| **도메인** | `SkillBadge` | `js/models/SkillBadge.js` | `#name`, `#category`, `#trackIds` | 기술명·허용 카테고리 검증, 카테고리·키워드·트랙 일치 여부 자체 판단 |
| **컬렉션** | `PortfolioCatalog` | `js/models/PortfolioCatalog.js` | `#tracks`, `#skills` | 원본 목록 보관, 중복 ID/기술명(대소문자 무시) 거부, 원본 불변 필터링 반환 |
| **상태** | `LanguageState` | `js/state/LanguageState.js` | `#current` | 현재 표시 언어(`ko` / `en`) 관리, 미지원 언어 요청 거부 시 기존 상태 유지 |
| **상태** | `FilterState` | `js/state/FilterState.js` | `#category`, `#keyword`, `#selectedTrackId` | 검색·카테고리·트랙 필터 조건 관리, `reset()` 시 초기 상태 복원 |
| **상태** | `CollapsibleSection` | `js/state/CollapsibleSection.js` | `#id`, `#title`, `#isExpanded` | 섹션별 독립 펼침/접힘 상태 관리 및 언어별 버튼 라벨 제공 |
| **뷰** | `PortfolioRenderer` | `js/view/PortfolioRenderer.js` | `#elements`, `#profile`, `#uiText` | 도메인·상태 객체가 전달한 데이터만으로 DOM 갱신 (규칙·필터 계산 금지) |
| **조정자** | `PortfolioController` | `js/controller/PortfolioController.js` | 각 객체 참조 | 사용자 이벤트를 받아 모델·상태 객체에 위임하고 결과를 뷰에 반영 |

### 핵심 기능 실행 시 객체 간 협력 흐름

1. **한국어 → 영어 전환 시**:
   - 사용자가 `EN` 버튼 클릭 → `PortfolioController.handleLanguageChange('en')` 호출
   - `LanguageState.setLanguage('en')`가 유효성 검증 후 현재 언어를 `'en'`으로 변경
   - `PortfolioController.renderAll()`이 `PortfolioCatalog`와 `FilterState`, `CollapsibleSection`의 기존 상태를 그대로 조회해 `PortfolioRenderer`에 전달
   - `PortfolioRenderer`가 각 객체의 `getTitle('en')`, `getDescription('en')`, `getToggleLabel('en')`을 호출하여 화면만 영어로 다시 그림 (**필터·접힘 상태 유지**)

2. **트랙 카드 클릭 및 기술 필터링 시**:
   - 사용자가 `Signal Corps & C4I` 카드 클릭 → `PortfolioController.handleTrackSelect('signal-c4i')`
   - `FilterState.toggleTrack('signal-c4i')`가 선택된 트랙 상태 갱신
   - `PortfolioCatalog.filterSkills(filterState)`가 각 `SkillBadge`의 `matchesCategory()`, `matchesKeyword()`, `matchesTrack()`에 판단을 위임해 새 배열 반환
   - `PortfolioRenderer.renderSkills(...)`가 일치하는 기술(`Network & Systems`)만 화면에 표시

```mermaid
flowchart LR
  User["사용자 입력"] --> Controller["PortfolioController"]
  Controller --> Lang["LanguageState"]
  Controller --> Filter["FilterState"]
  Controller --> Section["CollapsibleSection"]
  Controller --> Catalog["PortfolioCatalog"]
  Catalog --> Track["TrackCard / LocalizedText"]
  Catalog --> Skill["SkillBadge"]
  Controller --> Renderer["PortfolioRenderer"]
  Renderer --> DOM["브라우저 화면 (DOM)"]
```

---

## 3. 적용한 객체지향 개념과 주요 설계 결정

### 적용한 객체지향 개념
- **캡슐화(Encapsulation)**: JavaScript private 필드(`#ko`, `#skills`, `#current`, `#isExpanded` 등)를 사용하여 외부 코드가 내부 상태를 임의로 변경하지 못하도록 막고, 검증된 메서드를 통해서만 상태를 읽거나 변경하게 했습니다.
- **불변성 및 방어적 복사(Immutability & Defensive Copy)**: `LocalizedText`, `TrackCard`, `SkillBadge`는 생성 시 `Object.freeze()`로 동결하고, `PortfolioCatalog.getAllSkills()` 등은 항상 복사본 배열(`[...this.#skills]`)을 반환하여 외부 조작으로부터 원본 목록을 보호했습니다.
- **단일 책임 원칙(SRP)과 협력(Collaboration)**: 데이터·규칙(Models), 화면 상태(State), DOM 렌더링(View), 이벤트 조정(Controller)을 명확히 분리했습니다.

### 중요한 설계 결정 2가지

1. **상속 대신 구성(Composition)으로 다국어 표현 분리 (`LocalizedText` 도입)**
   - *선택*: `KoreanTrackCard`, `EnglishTrackCard`처럼 언어별 하위 클래스를 상속으로 나누지 않고, `TrackCard`가 `LocalizedText` 객체를 필드로 보유(구성)하도록 설계했습니다.
   - *이유*: 언어가 바뀌어도 트랙의 정체성(`id`)과 연관 기술(`relatedSkills`)은 동일합니다. 구성 방식을 사용하면 공통 정보 중복을 없애고, 향후 새 언어(예: 일본어)를 추가할 때도 `LocalizedText`와 `LanguageState`만 확장하면 됩니다.
2. **도메인 검증(Fail-Fast)과 DOM 렌더링의 완전 분리**
   - *선택*: 빈 문자열이나 중복 기술, 미지원 언어 코드 검사를 DOM 이벤트 핸들러가 아닌 도메인·상태 객체 내부에서 수행하고 예외(`Error`)를 발생시키도록 했습니다.
   - *이유*: 화면(브라우저)이 없는 Node.js 환경에서도 동일한 규칙을 자동 테스트(`tests/portfolio.test.js`)로 검증할 수 있으며, 어떤 경로로 데이터가 들어오더라도 잘못된 상태가 저장되지 않습니다.

---

## 4. 동작 확인 사례 및 검증 결과

Node.js 자동 테스트(`node tests/portfolio.test.js`)와 브라우저 수동 조작을 통해 정상 동작, 경계·예외 상황, 상태 유지, 확장성을 모두 확인했습니다.

| 구분 | 확인 사례 | 입력 · 요청 조건 | 예상 결과 | 실제 확인 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **정상 동작** | 한/영 전환 및 의미 유지 | `KO` → `EN` → `KO` 버튼 순차 클릭 | 프로필·트랙 설명·버튼 라벨이 전환되며 원본 의미가 유지됨 | **PASS** (자동 테스트 #1 및 브라우저 확인) |
| **정상 동작** | 복합 필터 및 검색 | 카테고리 `Language` + 트랙 `Practical Automation` + 검색어 `py` | 교집합에 해당하는 `Python` 1개만 표시 | **PASS** (자동 테스트 #2 및 브라우저 확인) |
| **정상 동작** | 필터 초기화 | 필터 적용 후 `필터 초기화` 클릭 (`reset()`) | 원본 기술 7개 전체 목록으로 복원 | **PASS** (자동 테스트 #3 및 브라우저 확인) |
| **경계·예외** | 미지원 언어 요청 | `languageState.setLanguage('jp')` 호출 | 예외 발생으로 거부되고 기존 `'ko'` 상태 유지 | **PASS** (자동 테스트 #4) |
| **경계·예외** | 필수 정보 누락 / 오입력 | 공백 기술명(`"   "`) 또는 미허용 카테고리 등록 시도 | 객체 생성 거부 및 오류 메시지 표시, 기존 목록 유지 | **PASS** (자동 테스트 #5 및 브라우저 폼 확인) |
| **경계·예외** | 중복 기술 등록 | 대소문자만 다른 `'python'` 추가 시도 | 중복 등록 거부(`Error`) 및 기존 7개 목록 유지 | **PASS** (자동 테스트 #6 및 브라우저 폼 확인) |
| **경계·예외** | 검색 결과 없음 | 검색창에 `'NonExistentTechXYZ'` 입력 | 빈 배열 반환, 오류 없이 안내 문구 표시 | **PASS** (자동 테스트 #7 및 브라우저 확인) |
| **상태 유지** | 섹션 독립성 | `Focus & Track` 섹션만 접기 클릭 | `Focus & Track`만 접히고 `Skills & Tools`는 펼침 유지 | **PASS** (자동 테스트 #8 및 브라우저 확인) |
| **상태 유지** | 언어 전환 시 상태 보존 | `Focus & Track` 접힘 + `CS & Systems` 필터 상태에서 `EN` 전환 | 접힘 상태(`Expand` 라벨)와 필터링된 2개 기술 그대로 유지 | **PASS** (자동 테스트 #9 및 브라우저 확인) |
| **상태 유지** | 원본 목록 불변성 | `catalog.getAllSkills().pop()` 실행 | 외부 배열만 변경되고 카탈로그 원본은 7개 유지 | **PASS** (자동 테스트 #10) |
| **확장·변경** | 새 항목 추가 확장 | `catalog.addTrack()`·`addSkill()`로 새 항목 추가 | 기존 코드 수정 없이 다국어 표시 및 트랙 필터 즉시 동작 | **PASS** (자동 테스트 #11) |

- **자동 테스트 실행 결과**: `Result: 11 passed, 0 failed` (`node tests/portfolio.test.js`)

---

## 5. 다른 방법과 비교한 이점 · 비용 · 한계

- **이점**: 단순 정적 HTML이나 단일 절차형 스크립트와 비교해, 콘텐츠 추가 시 `js/data/portfolioData.js`만 수정하면 되어 유지보수가 쉽습니다. 또한 도메인 로직과 DOM이 분리되어 자동 단위 테스트가 가능합니다.
- **비용**: 페이지 규모에 비해 파일 수(모델·상태·뷰·컨트롤러)와 초기 설계 코드량이 늘어났습니다.
- **한계**: 브라우저에서 `+ 기술 추가 테스트` 폼으로 추가한 항목은 메모리(`PortfolioCatalog`)에만 유지되므로 페이지를 새로고침하면 `portfolioData.js`의 초기 상태로 돌아갑니다. 영구 저장이 필요해지면 `localStorage`나 별도 저장소 어댑터 객체를 추가해 확장할 수 있습니다.

---

## 6. 실행 방법 및 GitHub Pages 게시 방법

### 1) 브라우저에서 바로 실행
- 프로젝트 폴더의 `index.html`을 웹 브라우저로 직접 열거나, VS Code Live Server 등으로 실행합니다. (별도 빌드 도구나 서버가 필요하지 않습니다.)
- 개선 전 화면은 `legacy/index.html`을 열어 비교할 수 있습니다.

### 2) 자동 검증 테스트 실행 (Node.js 18 이상)
```bash
node tests/portfolio.test.js
```

### 3) GitHub Pages 게시 방법
1. 새 공개(Public) GitHub 저장소를 생성하고 이 프로젝트 파일 전체를 업로드(push)합니다.
2. 저장소의 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/ (root)`로 설정하고 저장합니다.
3. 잠시 후 생성되는 GitHub Pages URL에서 개선된 포트폴리오 페이지를 브라우저로 확인할 수 있습니다.
