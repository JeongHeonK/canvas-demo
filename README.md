# PixelForge

브라우저 기반 픽셀 마스크 에디터. React + Konva 캔버스 위에서 브러시/지우개/채우기 도구로 이미지 위에 마스크를 그리고, XOR + RLE 델타 압축 기반 undo/redo 히스토리를 지원합니다.

## Tech Stack

- **React 19** + **TypeScript 5.9** (strict)
- **Konva / react-konva** - 2D 캔버스 렌더링
- **Zustand** - 상태 관리
- **Tailwind CSS 4** - 스타일링
- **Vite 7** - 빌드
- **Vitest** + **Testing Library** - 테스트
- **Biome** - lint / format

## Architecture

[Feature-Sliced Design](https://feature-sliced.design/) 4레이어 간소화 구조:

```
src/
├── app/              앱 초기화, 전체 조합
├── widgets/          독립 UI 블록 (canvas-editor, dashboard, layout)
├── features/         사용자 시나리오 (painting, tools, viewport)
└── shared/           재사용 유틸, 엔진, 타입, hooks
```

의존성 흐름: `app → widgets → features → shared` (단방향)

## Getting Started

```bash
npm install
npm run dev       # 개발 서버 (http://localhost:5173)
```

## Scripts

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | TypeScript 체크 + 프로덕션 빌드 |
| `npm test` | 전체 테스트 실행 |
| `npm run test:watch` | 테스트 watch 모드 |
| `npm run lint` | Biome lint/format 체크 |
| `npm run lint:fix` | Biome 자동 수정 |
