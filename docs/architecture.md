# Architecture Reference

## Performance Architecture

### Layer Separation (Konva Multi-Layer)

Konva의 `<Layer>`는 각각 독립적인 HTML5 `<canvas>` 요소에 매핑된다. 레이어를 분리하면 변경이 발생한 캔버스만 redraw하므로 불필요한 렌더링을 제거할 수 있다.

**단일 Layer (off)**:
```
[Stage]
  └─ Layer (1개 canvas)
       ├─ 배경 이미지
       ├─ 마스크
       └─ 커서
```
커서 이동 시 배경 이미지 + 마스크 + 커서를 매번 전부 다시 그린다.

**분리된 Layer (on)**:
```
[Stage]
  ├─ BackgroundLayer (canvas #1)  ← 이미지 로드 시 1번만 렌더
  ├─ DrawingLayer    (canvas #2)  ← 브러시/floodFill 시에만 렌더
  └─ UILayer         (canvas #3)  ← mousemove마다 렌더 (커서만)
```

| Layer | 렌더 시점 | listening |
|-------|----------|-----------|
| BackgroundLayer | 이미지 로드 시 **1회** | `false` (hit detection 스킵) |
| DrawingLayer | 브러시 stroke / floodFill 시 | `true` |
| UILayer | `mousemove` 이벤트마다 | `false` (hit detection 스킵) |

커서가 움직일 때 UILayer 캔버스만 redraw되고, 나머지 두 캔버스는 GPU 상에서 합성(composite)만 된다. `listening={false}`로 Konva의 hit detection 연산도 스킵한다.

### Web Worker (Flood Fill Offloading)

Flood fill은 BFS로 전체 마스크를 탐색하는 O(width × height) 연산이다. 큰 이미지에서 메인 스레드에서 실행하면 UI가 블로킹된다.

**메인 스레드 실행 (worker off)**:
```
Main Thread:  [floodFill ██████████] [UI 응답 불가] [렌더링 재개]
```

**Web Worker 실행 (worker on)**:
```
Main Thread:  [postMessage] [UI 정상 응답] [결과 수신 → 렌더링]
Worker:       [floodFill ██████████] [postMessage]
```

구현 구조:

```
FloodFillWorker (shared/engine/worker.ts)
  ├─ ensureWorker()     lazy 초기화, Worker 미지원 시 메인 스레드 fallback
  ├─ fill()             mask 복사 → Worker로 transfer → Promise 반환
  └─ terminate()        pending reject 후 Worker 종료

flood-fill.worker.ts (shared/workers/)
  └─ onmessage          floodFill() 실행 → 결과 mask를 transfer로 반환
```

- `Transferable` 사용: `Uint8Array.buffer`를 zero-copy로 Worker에 전달/반환하여 복사 오버헤드 제거
- Promise 기반 요청-응답: `id`로 매칭하여 동시 요청 처리 가능 (현재는 `isFloodFilling` 가드로 직렬화)
- Graceful fallback: Worker 생성 실패 시 메인 스레드에서 동기 실행

### XOR + RLE Delta History

Undo/redo 히스토리를 전체 마스크 스냅샷 대신 XOR 델타 + RLE 압축으로 저장한다.

```
pushState:  delta = prevSnapshot XOR currentMask → RLE 압축 → undoStack에 push
undo:       delta를 RLE 디코딩 → prevSnapshot XOR= delta → mask 복원
redo:       동일 로직 역방향
```

메모리 절감 효과:
- Naive: 히스토리 N개 × (width × height) bytes
- XOR+RLE: 변경된 픽셀만 저장, 연속된 0은 RLE로 압축 → 보통 90%+ 절감

## FSD Layer Rules

의존성 흐름: `app → widgets → features → shared` (단방향)

| 규칙 | 설명 |
|------|------|
| 단방향 의존성 | 같은 레이어 또는 상위 레이어에서 import 금지 |
| Public API | 각 slice는 `index.ts`로 외부 인터페이스 정의. 내부 모듈 직접 import 금지 |
| Slice 독립성 | 같은 레이어의 slice끼리 직접 import 금지 |
| 허용된 예외 | `features/tools → features/painting` (painting을 하위 의존으로 취급) |

### Slice 내부 구조 (Segments)

```
features/{slice}/
├── ui/           # React 컴포넌트
├── model/        # store, types, 비즈니스 로직
├── lib/          # 유틸리티 함수
└── index.ts      # Public API
```
