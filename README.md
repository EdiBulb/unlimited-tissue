# Unlimited Tissue

곽티슈에서 티슈를 손으로 잡고 위로 당기면, 진짜 뽑는 소리와 함께 계속해서 무한으로 뽑히는 사이트. 뽑을 때마다 바닥에 티슈가 쌓입니다. React + TypeScript + Vite로 만든 미니 프로젝트, 백엔드 없음.

## 로컬에서 실행하기

```bash
npm install
npm run dev
```

빌드/린트 확인:

```bash
npm run build
npm run lint
```

## 어떻게 작동하나

- `src/components/TissueBox.tsx` — 티슈를 클릭(포인터 다운)하고 위로 드래그하면, 드래그한 거리(`PULL_DISTANCE`, 기본 90px)만큼마다 티슈 한 장이 완성되어 바닥 더미(`pile`)에 추가됩니다. 손을 떼지 않고 계속 위로 드래그하면 연속으로 여러 장이 뽑힙니다 — 실제 곽티슈처럼요.
- `src/utils/audio.ts` — 화이트 노이즈를 밴드패스 필터에 통과시켜서 종이 뽑는 "쓱" 소리를 합성합니다. 외부 오디오 파일 없음.
- 포인터 이벤트(`onPointerDown`/`onPointerMove`) + `setPointerCapture`를 써서 마우스와 터치 둘 다 동일하게 동작합니다.

## 배포하기

```bash
npm install -g vercel
vercel
```

또는 `npm run build`로 만든 `dist` 폴더를 Netlify Drop(https://app.netlify.com/drop)에 드래그해도 됩니다.

## 영상 찍을 때 팁

- 화면 녹화로 한 손으로 계속 위로 드래그하는 걸 5~10초 정도 담으면, 바닥에 티슈가 쌓여가는 모습 자체가 훅이 됩니다.
- 소리를 꼭 켜고 찍으세요 — 뽑는 소리가 핵심 쾌감 포인트입니다.
