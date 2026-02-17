# Pixel Canvas Editor PRD

## 개요

- **목적**: Canvas 렌더링 최적화, 메모리 효율적 Undo/Redo, 비동기 처리 기술을 시연하는 오픈소스 데모 프로젝트
- **대상 사용자**: 채용 담당자, 기술 면접관, 프론트엔드 개발자 커뮤니티
- **문제 정의**: 회사 프로젝트(SNUAILAB X-ray Labeling Tool)의 핵심 기술력을 NDA 없이 독립적으로 증명할 수 있는 공개 포트폴리오가 필요

## 배경

회사에서 적용한 Canvas + 비동기 최적화 기술을 추출하여, 면접 대응 및 GitHub 프로필 핀 고정용 오픈소스 프로젝트로 제작한다. 라이브 데모(GitHub Pages)를 통해 즉시 확인 가능해야 한다.

---

## 요구사항

### 기능 요구사항 (Functional)

| ID | 요구사항 | 우선순위 | 상세 |
|----|----------|----------|------|
| F1 | Canvas 레이어 분리 렌더링 | P0 | Background(정적) / Drawing(동적) / UI(초고빈도) 3개 레이어로 독립 렌더링. Konva.js Stage 내 Layer 분리 |
| F2 | FPS 모니터 오버레이 | P0 | requestAnimationFrame 기반 실시간 FPS 카운터. 화면 좌상단 표시 |
| F3 | 레이어 분리 ON/OFF 토글 | P0 | 레이어 분리 전/후 FPS 차이를 시각적으로 비교하는 데모용 토글 |
| F4 | Uint8Array Bitmask 엔진 | P0 | `Uint8Array(width * height)` 기반 픽셀 마스크 저장 및 조작 |
| F5 | Brush 도구 | P0 | 원형 마스크 그리기/지우기. 크기 조절 슬라이더 포함 |
| F6 | BFS Flood Fill | P0 | 클릭 위치에서 연결 영역 자동 채움. 큐 기반 BFS (스택 오버플로 방지) |
| F7 | Eraser 도구 | P0 | 마스크 영역 지우기 |
| F8 | XOR 델타 인코딩 Undo/Redo | P0 | `[현재 mask] XOR [이전 mask] -> [delta]` 방식으로 변경 픽셀만 추출. XOR self-inverse 특성 활용 |
| F9 | RLE 압축 | P0 | XOR 델타에 RLE 압축 적용. 연속 0 압축으로 메모리 절약 |
| F10 | 나이브 vs XOR+RLE 메모리 비교 UI | P0 | 나이브 방식(빨간 바) vs XOR+RLE(초록 바) 실시간 메모리 사용량 비교. 압축률 표시 |
| F11 | Color Picker | P1 | 마스크 오버레이 색상 선택 |
| F12 | Clear All | P1 | 전체 마스크 초기화 |
| F13 | OffscreenCanvas + Web Worker | P1 | 대용량 BFS flood fill을 Worker에서 수행. 메인 스레드 블로킹 방지 |
| F14 | Worker 유무 토글 | P1 | Worker ON/OFF 전환으로 UI 반응성 차이 체감 데모 |
| F15 | 이미지 로딩 최적화 | P2 | createImageBitmap 디코딩 오프로딩, 프로그레스 표시, lazy 로딩 + 캐싱 |
| F16 | 샘플 이미지 제공 | P1 | 3~4장 기본 제공. 드래그 앤 드롭 업로드도 지원 |
| F17 | 키보드 단축키 | P1 | Ctrl+Z (Undo), Ctrl+Shift+Z (Redo) |
| F18 | 반응형 레이아웃 | P2 | 다양한 화면 크기 대응 |

### 비기능 요구사항 (Non-Functional)

| 항목 | 기준 |
|------|------|
| 성능 - FPS | 레이어 분리 시 UI 인터랙션 60fps 유지 |
| 성능 - 메모리 | XOR+RLE 적용 시 나이브 대비 90%+ 메모리 절감 (목표 97.5%) |
| 성능 - 메인 스레드 | Worker 사용 시 대규모 flood fill에서도 UI 프리징 없음 |
| 빌드 | Vite 기반 빠른 HMR, 빌드 시간 최소화 |
| 코드 품질 | Biome (lint/format) 적용 |
| 배포 | GitHub Actions → GitHub Pages 자동 배포 |
| 브라우저 호환성 | 모던 브라우저 (Chrome, Firefox, Safari, Edge 최신 2개 버전) |
| 타입 안전성 | TypeScript strict 모드 |

---

## 범위

### 포함 (In Scope)

- Canvas 레이어 분리 렌더링 및 FPS 비교 데모
- Uint8Array 기반 Bitmask 픽셀 조작 (Brush, Eraser, Flood Fill)
- XOR 델타 + RLE 압축 Undo/Redo 및 메모리 비교 대시보드
- OffscreenCanvas + Web Worker 비동기 처리 및 비교 데모
- 도구 패널 (Brush, Eraser, Flood Fill, Color Picker, Clear All)
- 성능 대시보드 (FPS, 메모리 사용량, 압축률, 히스토리 스택)
- GitHub Pages 라이브 데모 배포
- 샘플 이미지 및 드래그 앤 드롭 업로드

### 제외 (Out of Scope)

- 서버 사이드 저장/로드 (로컬 전용)
- 다중 사용자 협업
- 마스크 내보내기/불러오기 (파일 I/O)
- 모바일 터치 최적화 (데스크톱 우선)
- 다국어 지원 (한국어/영어 혼용 허용)
- 실제 X-ray 이미지 또는 의료 데이터 사용

---

## 성공 지표

| 지표 | 목표값 | 측정 방법 |
|------|--------|----------|
| 레이어 분리 FPS 향상 | 분리 OFF < 30fps → 분리 ON ≥ 55fps | FPS 모니터 오버레이 실측 |
| Undo/Redo 메모리 절감률 | ≥ 90% (목표 97.5%) | 나이브 vs XOR+RLE 메모리 비교 UI |
| Worker 적용 시 UI 반응성 | Flood fill 중 입력 지연 < 16ms | Worker ON/OFF 토글 비교 |
| 라이브 데모 접근성 | GitHub Pages 정상 배포 | URL 접속 확인 |
| 코드 품질 | Biome lint 에러 0건 | CI 파이프라인 |

---

## 의존성

- **기술 스택**:
  - Vite (빌드)
  - React + TypeScript (UI)
  - Konva.js + react-konva (Canvas 렌더링)
  - Web Worker API (비동기 처리)
  - Tailwind CSS 4 (스타일링)
  - Biome (lint/format)
- **인프라**:
  - GitHub Actions (CI/CD)
  - GitHub Pages (배포)
- **데이터**: 샘플 이미지 3~4장 (저작권 프리 이미지)
- **팀**: 1인 개발 (별도 협업 불필요)

---

## 타임라인

| 마일스톤 | 내용 | Phase |
|----------|------|-------|
| M1 | 프로젝트 셋업 (Vite + React + TS + Konva + Biome + GitHub Pages 배포) | Phase 1 |
| M2 | 레이어 분리 렌더링 + FPS 모니터 + ON/OFF 토글 | Phase 1 |
| M3 | Bitmask 엔진 + Brush/Eraser/Flood Fill + 도구 패널 | Phase 2 |
| M4 | 나이브 Undo/Redo → XOR 델타 + RLE 압축 + 메모리 비교 대시보드 | Phase 3 |
| M5 | OffscreenCanvas + Worker + Worker 비교 토글 | Phase 4 |
| M6 | 데모 페이지 완성 + README + 최종 배포 | Phase 5 |

---

## 아키텍처

### 파일 구조

```
src/
├── components/
│   ├── Canvas/
│   │   ├── BackgroundLayer.tsx    # 이미지 렌더링 (정적)
│   │   ├── DrawingLayer.tsx       # 사용자 드로잉 (동적)
│   │   ├── UILayer.tsx            # 커서, 가이드라인 (초고빈도)
│   │   └── CanvasEditor.tsx       # 레이어 통합 컨테이너
│   ├── Tools/
│   │   ├── ToolPanel.tsx          # 도구 선택 패널
│   │   └── BrushSizeSlider.tsx    # 브러시 크기 조절
│   ├── Dashboard/
│   │   ├── FpsMonitor.tsx         # FPS 실시간 표시
│   │   ├── MemoryComparison.tsx   # 나이브 vs XOR+RLE 비교
│   │   └── HistoryStack.tsx       # Undo/Redo 스택 시각화
│   └── Layout.tsx                 # 전체 레이아웃
├── engine/
│   ├── bitmask.ts                 # Uint8Array 마스크 연산
│   ├── flood-fill.ts              # BFS flood fill
│   ├── history.ts                 # XOR 델타 + RLE Undo/Redo
│   ├── rle.ts                     # RLE 인코딩/디코딩
│   └── worker.ts                  # Worker 통신 래퍼
├── hooks/
│   ├── useCanvas.ts               # Canvas 상태 관리
│   ├── useFps.ts                  # FPS 측정
│   └── useHistory.ts              # Undo/Redo 히스토리
├── workers/
│   └── flood-fill.worker.ts       # Web Worker (BFS 실행)
└── App.tsx
```

### 핵심 데이터 흐름

```
[사용자 입력] → [도구 선택] → [Bitmask 엔진 조작]
                                    ↓
                            [XOR 델타 생성]
                                    ↓
                            [RLE 압축 → 히스토리 저장]
                                    ↓
                            [Canvas 레이어 렌더링]
                                    ↓
                            [성능 대시보드 업데이트]
```

---

## 기술적 핵심 구현 사항

### 1. 레이어 분리 렌더링

- Konva.js의 `Layer` 컴포넌트를 활용한 물리적 Canvas 분리
- `React.memo` + `useCallback`으로 레이어 간 리렌더링 격리
- UI Layer만 갱신 시 Background/Drawing Layer 리렌더 차단

### 2. XOR 델타 + RLE 압축

```
Undo 저장: current_mask XOR previous_mask → delta → RLE(delta) → push to stack
Undo 실행: current_mask XOR RLE_decode(stack.pop()) → restored_mask
Redo 실행: 동일 delta 재적용 (XOR self-inverse 특성)
```

### 3. Web Worker 통합

- `flood-fill.worker.ts`에서 BFS 연산 수행
- `postMessage`로 마스크 데이터 전송 (Transferable Objects 활용)
- Worker 완료 후 메인 스레드에서 Canvas 업데이트

---

## 어필 포인트 매핑

| 데모 기능 | 증명하는 역량 |
|-----------|---------------|
| 레이어 분리 + FPS 토글 | Canvas 렌더링 최적화 |
| Bitmask + BFS | 저수준 픽셀 조작 |
| XOR+RLE + 메모리 비교 | 알고리즘 설계, 메모리 최적화 |
| OffscreenCanvas Worker | 비동기 처리, 메인 스레드 보호 |
| 성능 대시보드 | 측정 기반 개선 마인드 |
