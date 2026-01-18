# K6 부하 테스트 - 빠른 시작 ⚡

## 🎯 5개 API 엔드포인트 테스트

1. **전국 시도 조회** - `scope=SIDO`
2. **법정구별 조회** - `scope=GUGUN`  
3. **동별 조회** - `scope=DONG`
4. **아파트별 조회** - `scope=APT`
5. **아파트 동별 조회** - `scope=APT_DONG`

---

## 📦 K6 설치 (한 번만)

```powershell
# Chocolatey로 설치
choco install k6

# 또는 Winget으로 설치
winget install k6 --source winget

# 설치 확인
k6 version
```

---

## 🚀 빠른 실행

### 방법 1: PowerShell 스크립트 사용 (추천)

```powershell
# 간단한 테스트 (20명, 3.5분)
.\run-k6-test.ps1 simple

# 종합 테스트 (50명, 5분)
.\run-k6-test.ps1 full

# 특정 API만 테스트
.\run-k6-test.ps1 apt

# 모든 API 개별 테스트
.\run-k6-test.ps1 all
```

### 방법 2: 직접 실행

```powershell
# Docker 실행 확인
docker compose up -d

# 간단한 테스트
k6 run k6-simple-test.js

# 종합 테스트
k6 run k6-load-test.js

# 개별 API 테스트 (아파트 조회)
k6 run -e SCENARIO=apt k6-single-api-test.js
```

---

## 📊 테스트 스크립트

| 파일 | 용도 | 가상 사용자 | 시간 |
|------|------|------------|------|
| `k6-simple-test.js` | 빠른 확인 | 최대 20명 | 3.5분 |
| `k6-load-test.js` | 종합 성능 | 최대 50명 | 5분 |
| `k6-single-api-test.js` | 개별 API | 최대 100명 | 2분 |

---

## 📈 결과 확인

테스트 실행 시 다음 지표를 확인하세요:

- **http_req_duration**: 응답 시간
  - `p(95) < 2000ms` ✅
  - `p(99) < 5000ms` ✅
  
- **http_req_failed**: 실패율
  - `< 5%` ✅

- **http_reqs**: TPS (초당 요청 수)

---

## 🔍 개별 API 테스트

```powershell
# 시도 조회
k6 run -e SCENARIO=sido k6-single-api-test.js

# 구군 조회
k6 run -e SCENARIO=gugun k6-single-api-test.js

# 동 조회
k6 run -e SCENARIO=dong k6-single-api-test.js

# 아파트 조회
k6 run -e SCENARIO=apt k6-single-api-test.js

# 아파트 동 조회
k6 run -e SCENARIO=aptDong k6-single-api-test.js
```

---

## 💡 유용한 명령어

```powershell
# Docker 리소스 모니터링
docker stats

# 애플리케이션 로그 확인
docker compose logs -f app

# 결과를 JSON으로 저장
k6 run --out json=results.json k6-load-test.js
```

---

## 📚 상세 가이드

더 자세한 내용은 [K6_TEST_GUIDE.md](K6_TEST_GUIDE.md) 참조

---

## ⚙️ 테스트 시나리오 커스터마이징

스크립트를 편집하여 부하를 조정할 수 있습니다:

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // 50명까지 증가
    { duration: '2m', target: 50 },   // 50명 유지
    { duration: '30s', target: 0 },   // 종료
  ],
};
```

성공! 🎉

