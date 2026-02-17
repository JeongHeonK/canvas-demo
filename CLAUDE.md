# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

[TODO: canvas-demo 프로젝트의 목적과 주요 기능을 설명하세요]

## Architecture

```
src/
├── app/                    # [L1] 앱 초기화, 전체 조합
│   ├── App.tsx
│   └── index.ts
├── widgets/                # [L2] 독립 UI 블록
│   ├── canvas-editor/      #   캔버스 에디터 (CanvasEditor, BackgroundLayer, DrawingLayer, UILayer)
│   ├── dashboard/          #   진단 패널 (FpsMonitor, MemoryComparison, HistoryStack)
│   └── layout/             #   레이아웃 셸
├── features/               # [L3] 사용자 시나리오/액션
│   ├── painting/           #   그리기 + 히스토리 (canvasStore, historyStore)
│   ├── tools/              #   도구 선택 UI (ToolPanel, BottomBar)
│   └── viewport/           #   줌/패닝/커서 (viewportStore, cursorStore)
└── shared/                 # [L4] 재사용 유틸, 타입, 엔진
    ├── engine/             #   bitmask, flood-fill, rle, history, worker
    ├── hooks/              #   useFps, useEffectOnChange
    ├── types/              #   ToolType, Point, MemoryStats 등
    └── workers/            #   flood-fill.worker.ts
```

의존성 흐름: `app → widgets → features → shared` (단방향)

## Architecture Principles

### Feature-Sliced Design (FSD)

레이어 규칙: 상위 레이어만 하위 레이어를 import할 수 있다. 싱글 페이지 앱이므로 `pages/`, `entities/` 레이어는 생략.

```
app/        → 앱 초기화, 전체 조합
  ↓
widgets/    → 독립적 UI 블록 (canvas-editor, dashboard, layout)
  ↓
features/   → 사용자 시나리오/액션 (painting, tools, viewport)
  ↓
shared/     → 재사용 유틸, 타입, 엔진
```

- **단방향 의존성**: 같은 레이어 또는 상위 레이어에서 import 금지 (예: features → features ✗)
- **Public API**: 각 slice는 `index.ts`로 외부 인터페이스 정의. 내부 모듈 직접 import 금지
- **Slice 독립성**: 같은 레이어의 slice끼리 직접 import 금지. cross-import 필요 시 하위 레이어로 추출
- **허용된 예외**: `features/tools → features/painting` (단방향, painting을 하위 의존으로 취급)

### Slice 내부 구조 (Segments)

각 slice는 용도별 segment로 구성: `ui/`, `model/`, `api/`, `lib/`, `config/`

→ 상세 예시: [docs/architecture.md](docs/architecture.md)

### React TypeScript

**컴포넌트 설계**:
- Composition over Inheritance: props.children, render props, compound components
- 단방향 데이터 흐름 엄수. prop drilling 3단계 초과 시 Context 또는 상태 관리 도입

**TypeScript Strict**:
- `any` 사용 금지 → `unknown` + type guard 활용
- type assertion (`as`) 최소화 → 타입 추론과 narrowing 우선
- `interface`를 `type`보다 선호 (확장성, 선언 병합)
- Discriminated union으로 상태 모델링
- Generic으로 재사용 가능한 타입/컴포넌트 설계

**성능**:
- `React.memo`, `useMemo`, `useCallback`은 측정 후 필요 시에만
- 동적 import로 코드 분할
- Barrel exports는 slice의 Public API(`index.ts`)에만 사용. 그 외 직접 import로 tree-shaking 보장

## Development

```bash
# Build
npm run build

# Test
npm test

```

## Workflow

### 자율 구현 사이클

계획 기반 구현 시 아래 순서를 중단 없이 완주할 것:

1. 코드베이스 구조 + CLAUDE.md 읽기
2. 변경 대상 파일을 포괄하는 상세 구현 계획 작성
3. 모든 파일에 걸쳐 변경 구현
4. 린터 실행 및 이슈 수정
5. `/git-commit` 스킬로 커밋 (직접 `git commit` 금지)
6. README/버전 업데이트 (필요 시)

**원칙**: 구현~검증까지 자율 완료. 단, 커밋은 반드시 `/git-commit` 스킬을 사용할 것.

### 병렬 리팩토링 사이클

코드베이스 전체 리팩토링 시 서브 에이전트를 활용한 병렬 처리:

1. 모든 관련 소스 파일을 읽고 의존성 그래프 매핑
2. 리팩토링을 모듈/디렉토리별 독립적 하위 작업으로 분해
3. Task로 각 그룹에 병렬 서브 에이전트 생성 — 각자 변경 + 독립 검증
4. 모든 서브 에이전트 완료 후 전체 일관성 검토
5. 테스트 실행 → 통합 이슈 수정
6. 린터 실행 → 경고 수정
7. `/git-commit` 스킬로 커밋 (직접 `git commit` 금지)

**충돌 처리**: 서브 에이전트 간 충돌은 의존성 인식 순서(blockedBy)를 우선하여 해결.

### 마일스톤 체크포인트

미완성 세션 방지를 위한 체크포인트 기반 진행:

1. 작업을 번호 매긴 마일스톤으로 분할
2. 각 마일스톤 완료 후 테스트 실행 → `/git-commit` 스킬로 체크포인트 커밋
3. 오류/모호함 발생 시 멈추지 말 것 — 최선의 판단 후 코드 주석에 가정 문서화하고 계속 진행
4. 모든 마일스톤 후 전체 테스트 + 린터 실행, 실패 수정
5. `/git-commit` 스킬로 최종 커밋
6. 완료 검증: 모든 파일 저장, 테스트 통과, 린터 클린, README 업데이트

**원칙**: 절대 미완성 상태로 세션을 끝내지 말 것 — 항상 `/git-commit` 스킬로 진행 상황을 커밋할 것.

## Conventions

- **Commit**: 반드시 `/git-commit` 스킬을 사용. 직접 `git commit` 실행 금지. 형식: `<type>(<scope>): <설명>`
- **TypeScript 우선**: 새 파일은 항상 TypeScript 사용, strict 타이핑 선호
- **세션 내 완료**: 버전 범프와 README 업데이트는 같은 세션에서 반드시 완료 — 후속 작업으로 남기지 말 것
- **체크포인트 실행**: 다중 파일 구현 시 명시적 체크포인트로 분할, 각 단계 완료 확인 후 다음 진행
- **점진적 커밋**: 각 논리적 단위 완료 후 `/git-commit` 스킬로 커밋. 핵심 변경이 모두 커밋될 때까지 버전/README 업데이트로 넘어가지 말 것
- **lint-ignore 금지**: `biome-ignore`, `eslint-disable`, `@ts-ignore` 등 린터/타입 억제 주석 사용 금지. 린트 오류는 코드 수정으로 해결할 것
- [TODO: 추가 코딩 컨벤션, 네이밍 규칙 등]

## Context Management

세션 간 컨텍스트 연속성을 위한 Node.js 기반 hook 시스템 (`scripts/hooks/`).

| Hook | 트리거 | 동작 |
|------|--------|------|
| `session-start.cjs` | SessionStart | git 상태 + 최근 스냅샷/학습 내용을 stdout으로 출력 → Claude 컨텍스트 주입 |
| `pre-compact.cjs` | PreCompact | git diff/log + transcript tool 사용 파일 → `.claude/context/state_*.md` (최근 3개 유지) |
| `session-complete.cjs` | Stop | 커밋 목록 + 수정 파일 + 미커밋 변경 → `.claude/learnings/session_*.md` (최근 5개 유지) |

```
scripts/hooks/
├── lib/utils.cjs          # 공유 유틸리티 (git, transcript 파싱, 파일 관리)
├── session-start.cjs      # SessionStart → stdout 출력
├── pre-compact.cjs        # PreCompact → 스냅샷 저장
└── session-complete.cjs   # Stop → 학습 내용 저장
```
