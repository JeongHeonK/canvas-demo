# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

[TODO: canvas-demo 프로젝트의 목적과 주요 기능을 설명하세요]

## Architecture

```
canvas-demo/
├── docs/
├── public/
├── src/
```

[TODO: 각 디렉토리의 역할을 설명하세요]

## Architecture Principles

### Feature-Sliced Design (FSD)

레이어 규칙: 상위 레이어만 하위 레이어를 import할 수 있다.

```
app/        → 앱 초기화, 프로바이더, 라우팅, 글로벌 스타일
  ↓
pages/      → 페이지 단위 컴포지션 (라우트별 조합)
  ↓
widgets/    → 독립적 UI 블록 (Header, Sidebar 등)
  ↓
features/   → 사용자 시나리오/액션 (auth, create-post 등)
  ↓
entities/   → 비즈니스 엔티티 (user, product, order 등)
  ↓
shared/     → 재사용 유틸, UI kit, API 클라이언트, 타입, 설정
```

- **단방향 의존성**: 같은 레이어 또는 상위 레이어에서 import 금지 (예: features → features ✗, entities → features ✗)
- **Public API**: 각 slice는 `index.ts`로 외부 인터페이스 정의. 내부 모듈 직접 import 금지
- **Slice 독립성**: 같은 레이어의 slice끼리 직접 import 금지. cross-import 필요 시 하위 레이어로 추출

### Slice 내부 구조 (Segments)

각 slice는 용도별 segment로 구성:

| Segment | 역할 |
|---------|------|
| **ui/** | 컴포넌트, 스타일 |
| **model/** | 비즈니스 로직, 스토어, 타입 |
| **api/** | API 요청, 데이터 fetching |
| **lib/** | 유틸리티, 헬퍼 함수 |
| **config/** | 설정, 상수 |

```
features/auth/
├── ui/           # LoginForm, AuthButton 등
├── model/        # useAuth, authStore, types
├── api/          # loginApi, logoutApi
├── lib/          # tokenUtils, validation
└── index.ts      # Public API (외부 노출 대상만 export)
```

### React / Next.js TypeScript

**컴포넌트 설계**:
- Server Components 기본, `'use client'`는 인터랙션 필요 시에만
- Composition over Inheritance: props.children, render props, compound components
- 단방향 데이터 흐름 엄수. prop drilling 3단계 초과 시 Context 또는 상태 관리 도입

**TypeScript Strict**:
- `any` 사용 금지 → `unknown` + type guard 활용
- type assertion (`as`) 최소화 → 타입 추론과 narrowing 우선
- `interface`를 `type`보다 선호 (확장성, 선언 병합)
- Discriminated union으로 상태 모델링
- Generic으로 재사용 가능한 타입/컴포넌트 설계

**Data Fetching & 상태**:
- 서버 컴포넌트에서 데이터 fetch → 클라이언트 컴포넌트로 props 전달
- Server Actions로 mutation 처리
- Error Boundary + Suspense로 비동기 상태 관리

**성능**:
- `React.memo`, `useMemo`, `useCallback`은 측정 후 필요 시에만
- Dynamic import (`next/dynamic`)으로 코드 분할
- `next/image`, `next/font` 최적화 활용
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
4. 각 주요 변경 후 테스트 실행 → 실패 수정 → 통과할 때까지 반복
5. 린터 실행 및 이슈 수정
6. 변경 요약 커밋 메시지 작성 후 커밋
7. README/버전 업데이트 (필요 시)

**원칙**: 확인 요청 없이 전체 사이클 자율 완료. 멈추지 말 것.

### 병렬 리팩토링 사이클

코드베이스 전체 리팩토링 시 서브 에이전트를 활용한 병렬 처리:

1. 모든 관련 소스 파일을 읽고 의존성 그래프 매핑
2. 리팩토링을 모듈/디렉토리별 독립적 하위 작업으로 분해
3. Task로 각 그룹에 병렬 서브 에이전트 생성 — 각자 변경 + 독립 검증
4. 모든 서브 에이전트 완료 후 전체 일관성 검토
5. 테스트 실행 → 통합 이슈 수정
6. 린터 실행 → 경고 수정
7. 상세 메시지로 커밋

**충돌 처리**: 서브 에이전트 간 충돌은 의존성 인식 순서(blockedBy)를 우선하여 해결.

### 마일스톤 체크포인트

미완성 세션 방지를 위한 체크포인트 기반 진행:

1. 작업을 번호 매긴 마일스톤으로 분할
2. 각 마일스톤 완료 후 테스트 실행, `checkpoint: [마일스톤 설명]` 메시지로 커밋
3. 오류/모호함 발생 시 멈추지 말 것 — 최선의 판단 후 코드 주석에 가정 문서화하고 계속 진행
4. 모든 마일스톤 후 전체 테스트 + 린터 실행, 실패 수정
5. 최종 요약 커밋 작성
6. 완료 검증: 모든 파일 저장, 테스트 통과, 린터 클린, README 업데이트

**원칙**: 절대 미완성 상태로 세션을 끝내지 말 것 — 항상 진행 상황을 커밋할 것.

## Conventions

- **Commit**: `<type>(<scope>): <설명>`
- **TypeScript 우선**: 새 파일은 항상 TypeScript 사용, strict 타이핑 선호
- **세션 내 완료**: 버전 범프와 README 업데이트는 같은 세션에서 반드시 완료 — 후속 작업으로 남기지 말 것
- **체크포인트 실행**: 다중 파일 구현 시 명시적 체크포인트로 분할, 각 단계 완료 확인 후 다음 진행
- **점진적 커밋**: 각 논리적 단위 완료 후 즉시 커밋. 핵심 변경이 모두 커밋될 때까지 버전/README 업데이트로 넘어가지 말 것
- **변경 후 검증**: 변경 후 테스트/타입 체커 실행. (1) 무엇이 변경되었는지 (2) 테스트 통과/실패 (3) 타입 오류 유무 요약. 모든 검사 통과 시에만 완료 표시
- **텍스트 수정 표준화**: 대량 문자열 교체 시 이전/이후 diff 표시 후 교체 확인. 완료 후 grep으로 이전 문자열 잔여 인스턴스 없음 확인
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
