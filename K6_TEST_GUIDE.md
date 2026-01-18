# K6 부하 테스트 가이드

## 📋 목차
1. [K6 설치](#1-k6-설치)
2. [Docker 컨테이너 실행](#2-docker-컨테이너-실행)
3. [부하 테스트 스크립트](#3-부하-테스트-스크립트)
4. [테스트 실행 방법](#4-테스트-실행-방법)
5. [결과 분석](#5-결과-분석)

---

## 1. K6 설치

### Windows PowerShell에서 설치

#### 방법 1: Chocolatey (권장)
```powershell
choco install k6
```

#### 방법 2: Winget
```powershell
winget install k6 --source winget
```

#### 방법 3: 수동 설치
1. https://github.com/grafana/k6/releases 에서 최신 버전 다운로드
2. `k6-vX.X.X-windows-amd64.zip` 압축 해제
3. `k6.exe`를 PATH에 추가

### 설치 확인
```powershell
k6 version
```

---

## 2. Docker 컨테이너 실행

테스트하기 전에 애플리케이션이 실행 중인지 확인:

```powershell
# Docker Compose로 실행
docker compose up -d

# 로그 확인
docker compose logs -f app

# 애플리케이션이 정상 실행될 때까지 대기 (약 30초)
```

**확인 방법:**
```powershell
# Health Check
curl http://localhost:8080/actuator/health

# 또는 브라우저에서 http://localhost:8080/actuator/health 접속
```

---

## 3. 부하 테스트 스크립트

### 📁 k6-load-test.js (종합 테스트)
**5개 API를 모두 테스트하는 상세 버전**
- 전국 시도 조회
- 법정구별 조회
- 동별 조회
- 아파트별 조회
- 아파트 동별 조회

**부하 시나리오:**
- 30초: 0 → 10명
- 1분: 10 → 30명
- 1분: 30 → 50명
- 2분: 50명 유지
- 30초: 50 → 0명

### 📁 k6-simple-test.js (간단한 테스트)
**5개 API를 순차적으로 호출하는 심플 버전**

**부하 시나리오:**
- 1분: 0 → 20명
- 2분: 20명 유지
- 30초: 20 → 0명

### 📁 k6-single-api-test.js (개별 API 테스트)
**특정 API만 집중 테스트**

**부하 시나리오:**
- 30초: 0 → 50명
- 1분: 50 → 100명
- 30초: 100 → 0명

---

## 4. 테스트 실행 방법

### ✅ 기본 테스트 (종합)

```powershell
# 프로젝트 루트 디렉토리에서 실행
cd C:\dev\ssafy_git\backend

# 5개 API 종합 테스트 (추천)
k6 run k6-load-test.js
```

### ✅ 간단한 테스트

```powershell
# 가벼운 부하로 빠르게 테스트
k6 run k6-simple-test.js
```

### ✅ 개별 API 테스트

```powershell
# 시도 조회만 테스트
k6 run -e SCENARIO=sido k6-single-api-test.js

# 구군 조회만 테스트
k6 run -e SCENARIO=gugun k6-single-api-test.js

# 동 조회만 테스트
k6 run -e SCENARIO=dong k6-single-api-test.js

# 아파트 조회만 테스트
k6 run -e SCENARIO=apt k6-single-api-test.js

# 아파트 동 조회만 테스트
k6 run -e SCENARIO=aptDong k6-single-api-test.js
```

### ✅ 결과를 파일로 저장

```powershell
# JSON 형식으로 결과 저장
k6 run --out json=test-results.json k6-load-test.js

# CSV 형식으로 결과 저장
k6 run --out csv=test-results.csv k6-load-test.js

# 여러 출력 형식 동시 사용
k6 run --out json=results.json --out csv=results.csv k6-load-test.js
```

### ✅ 커스텀 부하 설정

```powershell
# 가상 사용자 10명으로 1분간 테스트
k6 run --vus 10 --duration 1m k6-simple-test.js

# 가상 사용자 100명으로 30초간 테스트
k6 run --vus 100 --duration 30s k6-simple-test.js
```

---

## 5. 결과 분석

### 📊 주요 지표 설명

#### **http_req_duration** (응답 시간)
- `avg`: 평균 응답 시간
- `min`: 최소 응답 시간
- `max`: 최대 응답 시간
- `p(95)`: 95번째 백분위수 (상위 5%를 제외한 응답 시간)
- `p(99)`: 99번째 백분위수 (상위 1%를 제외한 응답 시간)

**목표:**
- `p(95) < 2000ms`: 95%의 요청이 2초 이내
- `p(99) < 5000ms`: 99%의 요청이 5초 이내

#### **http_reqs** (총 요청 수)
- `count`: 총 요청 수
- `rate`: 초당 요청 수 (RPS, TPS)

#### **http_req_failed** (실패율)
- `rate`: 실패한 요청의 비율
- **목표:** `< 5%` (0.05)

#### **가상 사용자 (VUs)**
- 동시에 요청을 보내는 가상 사용자 수

### 📈 결과 예시 해석

```
✓ 시도 조회 성공 .................. 100.00% ✓ 1234    ✗ 0
✓ 구군 조회 성공 .................. 99.50%  ✓ 1228    ✗ 6

http_req_duration...............: avg=456ms  min=123ms  max=2.3s  p(95)=1.2s  p(99)=1.8s
http_reqs.......................: 6170      20.5/s
http_req_failed.................: 0.09%     ✓ 6       ✗ 6164
```

**해석:**
- 평균 응답 시간: 456ms (양호)
- P95: 1.2초 (목표 2초 이내 달성 ✅)
- P99: 1.8초 (목표 5초 이내 달성 ✅)
- TPS: 20.5 req/s
- 실패율: 0.09% (목표 5% 이내 달성 ✅)

### 🔍 성능 개선이 필요한 경우

#### 응답 시간이 느린 경우 (p95 > 2000ms)
- 데이터베이스 쿼리 최적화 (인덱스 추가)
- 캐싱 적용 (Redis, Local Cache)
- DB 커넥션 풀 크기 조정
- N+1 쿼리 문제 확인

#### 실패율이 높은 경우 (> 5%)
- 데이터베이스 연결 타임아웃 확인
- 메모리 부족 확인 (Docker 리소스 제한)
- 에러 로그 확인

#### TPS가 낮은 경우
- 애플리케이션 스레드 풀 크기 증가
- Docker CPU/메모리 제한 완화
- 비동기 처리 적용

---

## 6. 추가 팁

### 실시간 모니터링

테스트 중 다른 터미널에서 모니터링:

```powershell
# Docker 컨테이너 리소스 사용량 확인
docker stats

# 애플리케이션 로그 실시간 확인
docker compose logs -f app
```

### 단계별 테스트 권장 순서

1. **먼저 간단한 테스트로 시작**
   ```powershell
   k6 run k6-simple-test.js
   ```

2. **개별 API 성능 확인**
   ```powershell
   k6 run -e SCENARIO=sido k6-single-api-test.js
   k6 run -e SCENARIO=gugun k6-single-api-test.js
   k6 run -e SCENARIO=dong k6-single-api-test.js
   k6 run -e SCENARIO=apt k6-single-api-test.js
   k6 run -e SCENARIO=aptDong k6-single-api-test.js
   ```

3. **종합 부하 테스트**
   ```powershell
   k6 run k6-load-test.js
   ```

4. **결과 저장 및 분석**
   ```powershell
   k6 run --out json=results.json k6-load-test.js
   ```

### 테스트 후 정리

```powershell
# Docker 컨테이너 중지
docker compose down

# 또는 재시작
docker compose restart
```

---

## 📌 요약

| 스크립트 | 용도 | 가상 사용자 | 소요 시간 |
|---------|------|------------|----------|
| `k6-load-test.js` | 종합 성능 테스트 | 최대 50명 | 약 5분 |
| `k6-simple-test.js` | 빠른 확인 테스트 | 최대 20명 | 약 3.5분 |
| `k6-single-api-test.js` | 특정 API 집중 테스트 | 최대 100명 | 약 2분 |

**추천 시나리오:**
1. 개발 중: `k6-simple-test.js` 사용
2. 최적화 확인: `k6-single-api-test.js`로 개별 API 테스트
3. 배포 전: `k6-load-test.js`로 종합 테스트

---

## 🚀 빠른 시작

```powershell
# 1. K6 설치 확인
k6 version

# 2. Docker 실행
docker compose up -d

# 3. 애플리케이션 준비 대기 (30초)
Start-Sleep -Seconds 30

# 4. 테스트 실행
k6 run k6-simple-test.js
```

성공! 🎉

