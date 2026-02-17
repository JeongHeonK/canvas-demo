# Memory Stats Scenarios

## 시나리오: 메모리 비교 - 히스토리 쌓은 후 압축률 표시

### 사전 조건
- 시작 URL: `http://localhost:5173/canvas-demo/`
- 필요한 상태: 앱 로드 완료, 이미지 자동 로드됨

### 단계

1. **액션**: 페이지 로드 대기
   - **대상**: 브라우저
   - **검증**: 텍스트 `PixelForge`가 화면에 표시될 때까지 대기
   - **스크린샷**: `memory-stats_step01.png`

2. **액션**: 메모리 비교 패널 초기 상태 확인
   - **대상**: 오른쪽 패널에서 텍스트 `Naive Buffer`와 `XOR + RLE` 영역
   - **검증**:
     - `Naive Buffer` 텍스트와 빨간색 막대가 표시됨
     - `XOR + RLE` 텍스트와 작은 막대가 표시됨
     - 하단에 `Compression:` 텍스트가 포함된 배지가 표시됨
   - **스크린샷**: `memory-stats_step02.png`

3. **액션**: 캔버스에 여러 번 브러시 획 그리기 (히스토리 쌓기)
   - **대상**: 중앙 캔버스에서 5번 이상 드래그 (각각 마우스업으로 완료)
   - **검증**: 매 획마다 `Stack:` 카운터가 1씩 증가하여 `Stack: 5/50` 이상 도달
   - **스크린샷**: `memory-stats_step03.png`

4. **액션**: 메모리 비교 막대 변화 확인
   - **대상**: 오른쪽 패널의 `Naive Buffer`와 `XOR + RLE` 막대
   - **검증**:
     - `Naive Buffer`(빨간색) 막대의 너비가 증가함
     - `XOR + RLE` 막대의 너비가 `Naive Buffer`보다 작음
     - `Compression:` 배지에 0%보다 큰 퍼센트 값이 표시됨 (예: `Compression: 85%`)
   - **스크린샷**: `memory-stats_step04.png`

5. **액션**: 압축률이 양수인지 확인
   - **대상**: `Compression:` 텍스트가 포함된 배지
   - **검증**: `Compression:` 뒤의 숫자가 0보다 크고 100 이하인지 확인
   - **스크린샷**: `memory-stats_step05.png`

### 최종 검증
- [ ] `Naive Buffer` 막대가 `XOR + RLE` 막대보다 넓은지 확인
- [ ] `Compression:` 퍼센트가 0%보다 큰지 확인
- [ ] 히스토리 증가에 따라 메모리 막대가 커지는지 확인
