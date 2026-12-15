# QUALIX 생산 품질 대시보드

Next.js, PostgreSQL, WireMock 기반의 생산 품질 관리 데모입니다.

## 실행

Node.js 22 이상, Yarn, Docker Compose가 필요합니다. `bash scripts/demo.sh` 실행 후 http://localhost:3000 에 접속합니다. 최초 DB 생성 시 `db/init/01-quality.sql`이 `data/manufacturing_defect_dataset.csv`를 적재합니다. 데이터와 시정조치는 Docker 볼륨에 보존됩니다. 기존 PostgreSQL 데이터 디렉터리에는 초기화 스크립트가 다시 적용되지 않습니다.

`app/.env.example`의 `DATABASE_URL`, `API_BASE_URL`로 DB와 기준 API를 설정합니다. 시정조치는 동일한 DB에 저장됩니다. 실제 로그인, 이메일 발송 및 엑셀 다운로드는 제공하지 않습니다.

서비스 실행 중 `node --test scripts/quality.test.mjs`로 데이터 적재와 API 연동을 확인할 수 있습니다. 기본 주소가 다르면 `TEST_APP_URL`과 `DATABASE_URL`을 설정하세요.

## 데이터와 기준

- 원본에는 배치 ID와 날짜가 없어 CSV 행 순서로 `BATCH-0001` 등의 ID를 부여합니다. 날짜별 추세는 제공하지 않습니다.
- `DefectRate`는 퍼센트가 아닌 **1,000개당 불량 개수**로 표시합니다. 원본의 `DefectStatus`는 보존하지만 의미가 정의되지 않아 위험 판정에는 사용하지 않습니다.
- WireMock의 `GET /quality/kpis`가 지표 이름, 집계(`avg`, `count`, `sum`), 필드, 단위, 조건 및 위험 기준을 제공합니다. 현재 위험 배치 기준인 불량률 3개/1,000개 이상 등은 **실제 사내 기준이 아닌 데모용 가정**입니다.
- 전체 배치에 대한 단순 평균이며 생산량 가중 평균이 아닙니다. 위험 배치 개수는 모의 API의 필터로 계산합니다. API가 실패하거나 유효하지 않으면 임의 기준으로 대체하지 않고 오류를 표시합니다.
- 챗봇은 자유 생성형 AI가 아닌 제한된 조회 도구입니다. `전체 품질 요약`, `위험 배치`, `시정조치 현황`, `배치 123` 등의 질문을 지원합니다. 답변은 DB의 현재 값으로 계산합니다.
