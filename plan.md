# Canvas Demo Project 계획서

> 회사 프로젝트(SNUAILAB)에서 사용한 Canvas + 비동기 최적화 기술을 증명하는 오픈소스 데모 프로젝트

## 목표

- GitHub 핀 고정용 프로젝트
- 라이브 데모 (GitHub Pages)
- 면접에서 "코드 보여주세요" 대응

## 컨셉: Pixel Canvas Editor

미니 픽셀 에디터. 회사 X-ray Labeling Tool의 핵심 기술을 추출한 오픈소스 버전.

```
[Canvas 레이어 분리] + [Bitmask 픽셀 조작] + [XOR Undo/Redo] + [성능 시각화]
```

---

## Phase 1: Canvas 렌더링 기초 (Day 1 전반)

### 1-1. 프로젝트 셋업

- Vite + React + TypeScript
- Konva.js + react-konva
- GitHub Pages 배포 (GitHub Actions)
- Biome (lint/format)

### 1-2. 레이어 분리 렌더링

회사에서 한 것: Background/Annotation/UI 레이어 분리로 60fps 달성

**구현:**
- Background Layer: 이미지 렌더링 (정적)
- Drawing Layer: 사용자 드로잉 (동적)
- UI Layer: 커서, 가이드라인 (초고빈도 업데이트)

**핵심 포인트:**
- 레이어별 독립 렌더링 → UI 레이어만 갱신해도 Background 리렌더 안 함
- React.memo + useCallback으로 불필요한 리렌더링 차단
- 레이어 분리 전/후 fps 비교 토글 (데모용)

### 1-3. fps 모니터 오버레이

- requestAnimationFrame 기반 fps 카운터
- 화면 좌상단에 실시간 표시
- 레이어 분리 ON/OFF 토글로 차이 시각화

---

## Phase 2: Bitmask 픽셀 조작 (Day 1 후반)

### 2-1. Uint8Array Bitmask 엔진

회사에서 한 것: 픽셀 단위 마스크 + BFS 영역 추출

**구현:**
- `Uint8Array(width * height)` 기반 마스크 저장소
- Brush 도구: 원형 마스크 그리기/지우기
- BFS Flood Fill: 클릭 위치에서 연결 영역 자동 채움

**핵심 포인트:**
- Canvas ImageData ↔ Uint8Array 변환
- BFS 큐 기반 flood fill (스택 오버플로 방지)
- 마스크 → Canvas 오버레이 렌더링 (반투명 색상)

### 2-2. 도구 패널

- Brush (크기 조절 슬라이더)
- Eraser
- Flood Fill
- Color Picker (마스크 색상)
- Clear All

---

## Phase 3: XOR 델타 Undo/Redo (Day 2 전반)

### 3-1. 나이브 구현 (비교용)

- 전체 Uint8Array 스냅샷 저장
- 메모리 사용량 표시

### 3-2. XOR 델타 인코딩 + RLE 압축

회사에서 한 것: 2GB → 50MB (97.5% 감소)

**구현:**
```
[현재 mask] XOR [이전 mask] → [delta]
[delta] → RLE 압축 → [compressed delta]
```

- XOR로 변경 픽셀만 추출
- RLE로 연속 0 압축
- Undo: 저장된 delta XOR 현재 상태
- Redo: 동일 delta 재적용

**핵심 포인트:**
- 나이브 vs XOR+RLE 메모리 사용량 실시간 비교 UI
- 히스토리 스택 크기 표시
- XOR self-inverse 특성 활용 (방향 구분 불필요)

### 3-3. 성능 대시보드

- 나이브 방식 메모리 (빨간 바)
- XOR+RLE 방식 메모리 (초록 바)
- 압축률 실시간 표시
- Undo/Redo 스택 깊이

---

## Phase 4: 비동기 최적화 (Day 2 후반)

### 4-1. OffscreenCanvas + Worker

대용량 마스크 연산을 메인 스레드에서 분리

**구현:**
- Web Worker에서 BFS flood fill 수행
- OffscreenCanvas로 Worker 내 렌더링
- 메인 스레드 블로킹 없이 대규모 영역 채우기

**핵심 포인트:**
- Worker 유무 toggle → UI 반응성 차이 체감
- 대규모 flood fill 시 Worker 없으면 UI 프리징 시연

### 4-2. 이미지 로딩 최적화

- createImageBitmap으로 디코딩 오프로딩
- 대용량 이미지 로드 시 프로그레스 표시
- lazy 로딩 + 캐싱

---

## Phase 5: 마무리 (Day 2 저녁)

### 5-1. 데모 페이지 완성

- 샘플 이미지 3-4장 제공 (드래그 앤 드롭 업로드도 지원)
- 반응형 레이아웃
- 키보드 단축키 (Ctrl+Z, Ctrl+Shift+Z)

### 5-2. README 작성

```
# Pixel Canvas Editor

Canvas 렌더링 최적화와 메모리 효율적 Undo/Redo를 시연하는 데모 프로젝트.

## Live Demo
https://jeongheonk.github.io/pixel-canvas-editor/

## Features
- Konva.js 레이어 분리 렌더링 (fps 비교 토글)
- Uint8Array Bitmask + BFS Flood Fill
- XOR 델타 인코딩 + RLE 압축 Undo/Redo (메모리 비교 대시보드)
- OffscreenCanvas + Web Worker (UI 블로킹 비교)

## Architecture
[아키텍처 다이어그램]

## Performance
[스크린샷/GIF]
```

### 5-3. 배포

- GitHub Actions → GitHub Pages
- OG 이미지 설정 (공유 시 미리보기)

---

## 기술 스택

| 카테고리 | 선택 | 이유 |
|----------|------|------|
| 빌드 | Vite | 빠른 HMR, 가벼움 |
| UI | React + TypeScript | 실무 스택 일치 |
| Canvas | Konva.js + react-konva | 실무 스택 일치 |
| Worker | Web Worker API | 네이티브, 의존성 없음 |
| 스타일 | Tailwind CSS 4 | 빠른 UI 개발 |
| 배포 | GitHub Pages | 무료, 간편 |

## 파일 구조 (예상)

```
src/
├── components/
│   ├── Canvas/
│   │   ├── BackgroundLayer.tsx
│   │   ├── DrawingLayer.tsx
│   │   ├── UILayer.tsx
│   │   └── CanvasEditor.tsx
│   ├── Tools/
│   │   ├── ToolPanel.tsx
│   │   └── BrushSizeSlider.tsx
│   ├── Dashboard/
│   │   ├── FpsMonitor.tsx
│   │   ├── MemoryComparison.tsx
│   │   └── HistoryStack.tsx
│   └── Layout.tsx
├── engine/
│   ├── bitmask.ts          # Uint8Array 마스크 연산
│   ├── flood-fill.ts       # BFS flood fill
│   ├── history.ts          # XOR 델타 + RLE Undo/Redo
│   ├── rle.ts              # RLE 인코딩/디코딩
│   └── worker.ts           # OffscreenCanvas Worker
├── hooks/
│   ├── useCanvas.ts
│   ├── useFps.ts
│   └── useHistory.ts
├── workers/
│   └── flood-fill.worker.ts
└── App.tsx
```

## 어필 포인트 매핑

| 데모 기능 | 증명하는 역량 |
|-----------|---------------|
| 레이어 분리 + fps 토글 | Canvas 렌더링 최적화 |
| Bitmask + BFS | 저수준 픽셀 조작 |
| XOR+RLE + 메모리 비교 | 알고리즘 설계, 메모리 최적화 |
| OffscreenCanvas Worker | 비동기 처리, 메인 스레드 보호 |
| 성능 대시보드 | 측정 기반 개선 마인드 |
