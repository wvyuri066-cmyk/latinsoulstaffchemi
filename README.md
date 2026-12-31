# 라틴소울 2027 운영진 팀빌딩 테스트

18문항 성향·케미 테스트와 업무분장 초안을 만드는 웹앱입니다. Vite + React + TypeScript + Tailwind CSS.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run test     # 검증 스크립트 (닉네임, 전원 동등, 배정 균등, 채점, 공유 코드)
npm run build    # 타입 검사 + 배포 빌드
```

Node 22.12 이상이 필요합니다.

## Vercel 배포

GitHub에 올린 뒤 Vercel에서 저장소를 가져오면 됩니다. 설정은 `vercel.json`에 들어 있습니다.

## 쓰는 순서

1. 각자 폰에서 테스트를 마치고 **내 결과 코드 복사** 또는 **링크 공유**로 단톡방에 올립니다.
2. 한 사람이 `/team`에 카톡 대화를 통째로 붙여넣으면 코드를 모두 찾아 등록합니다.
3. **팀 전체 링크 복사**로 공유하면 다른 사람도 같은 명단을 볼 수 있습니다. 수동으로 바꾼 담당자와 옵션은 링크에 포함되지 않으니 **카톡용 복사**로 공유하세요.

## Supabase 실시간 저장 (선택)

1. Supabase SQL Editor에서 `supabase/schema.sql`을 실행합니다.
2. `.env`(로컬)와 Vercel 환경변수에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 넣고 다시 빌드합니다.

로그인이 없으므로 배포 주소를 아는 사람은 누구나 결과를 보고 지울 수 있습니다. 옵션과 수동 배정은 각자 기기에만 저장됩니다.

## 고칠 때 볼 파일

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 업무 목록 | `src/data/tasks.ts` |
| 업무별 성향 가중치 | `src/data/taskProfiles.ts` |
| 문항 | `src/data/questions.ts` |
| 캐릭터 문구 | `src/data/archetypes.ts` |
| 점수 가중치 | `src/lib/scoring.ts`의 `WEIGHTS` |
| 케미·배정 규칙 | `src/lib/matching.ts` |
