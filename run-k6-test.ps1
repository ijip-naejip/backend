# K6 부하 테스트 실행 스크립트
# 사용법: .\run-k6-test.ps1 [test-type]
# 예: .\run-k6-test.ps1 simple
#     .\run-k6-test.ps1 full
#     .\run-k6-test.ps1 apt

param(
    [string]$TestType = "simple"
)

Write-Host "🚀 K6 부하 테스트 시작" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Gray

# K6 설치 확인
Write-Host "`n📦 K6 설치 확인 중..." -ForegroundColor Yellow
try {
    $k6Version = k6 version 2>&1
    Write-Host "✅ K6 설치됨: $k6Version" -ForegroundColor Green
} catch {
    Write-Host "❌ K6가 설치되지 않았습니다." -ForegroundColor Red
    Write-Host "설치 방법: choco install k6" -ForegroundColor Yellow
    exit 1
}

# Docker 컨테이너 상태 확인
Write-Host "`n🐳 Docker 컨테이너 상태 확인 중..." -ForegroundColor Yellow
$dockerStatus = docker compose ps --format json 2>&1 | ConvertFrom-Json

if ($dockerStatus.State -ne "running") {
    Write-Host "⚠️  Docker 컨테이너가 실행 중이지 않습니다." -ForegroundColor Yellow
    Write-Host "Docker 컨테이너를 시작하시겠습니까? (Y/N)" -ForegroundColor Cyan
    $response = Read-Host

    if ($response -eq "Y" -or $response -eq "y") {
        Write-Host "Docker 컨테이너 시작 중..." -ForegroundColor Yellow
        docker compose up -d

        Write-Host "애플리케이션 시작 대기 중 (30초)..." -ForegroundColor Yellow
        Start-Sleep -Seconds 30
    } else {
        Write-Host "테스트를 취소합니다." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Docker 컨테이너 실행 중" -ForegroundColor Green
}

# Health Check
Write-Host "`n🏥 애플리케이션 Health Check..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-WebRequest -Uri "http://localhost:8080/actuator/health" -UseBasicParsing
    if ($healthCheck.StatusCode -eq 200) {
        Write-Host "✅ 애플리케이션 정상 작동" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ 애플리케이션이 응답하지 않습니다." -ForegroundColor Red
    Write-Host "Docker 로그를 확인하세요: docker compose logs app" -ForegroundColor Yellow
    exit 1
}

# 테스트 실행
Write-Host "`n" + "=" * 60 -ForegroundColor Gray
Write-Host "🧪 부하 테스트 실행 중..." -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outputDir = "k6-results"

# 결과 디렉토리 생성
if (!(Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

switch ($TestType.ToLower()) {
    "simple" {
        Write-Host "📝 간단한 테스트 (20명 가상 사용자)" -ForegroundColor Cyan
        k6 run --out json="$outputDir/simple_$timestamp.json" k6-simple-test.js
    }
    "full" {
        Write-Host "📝 종합 테스트 (최대 50명 가상 사용자)" -ForegroundColor Cyan
        k6 run --out json="$outputDir/full_$timestamp.json" k6-load-test.js
    }
    "sido" {
        Write-Host "📝 시도 조회 API 테스트" -ForegroundColor Cyan
        k6 run -e SCENARIO=sido --out json="$outputDir/sido_$timestamp.json" k6-single-api-test.js
    }
    "gugun" {
        Write-Host "📝 구군 조회 API 테스트" -ForegroundColor Cyan
        k6 run -e SCENARIO=gugun --out json="$outputDir/gugun_$timestamp.json" k6-single-api-test.js
    }
    "dong" {
        Write-Host "📝 동 조회 API 테스트" -ForegroundColor Cyan
        k6 run -e SCENARIO=dong --out json="$outputDir/dong_$timestamp.json" k6-single-api-test.js
    }
    "apt" {
        Write-Host "📝 아파트 조회 API 테스트" -ForegroundColor Cyan
        k6 run -e SCENARIO=apt --out json="$outputDir/apt_$timestamp.json" k6-single-api-test.js
    }
    "aptdong" {
        Write-Host "📝 아파트 동 조회 API 테스트" -ForegroundColor Cyan
        k6 run -e SCENARIO=aptDong --out json="$outputDir/aptdong_$timestamp.json" k6-single-api-test.js
    }
    "all" {
        Write-Host "📝 모든 개별 API 테스트 실행" -ForegroundColor Cyan

        $scenarios = @("sido", "gugun", "dong", "apt", "aptDong")
        foreach ($scenario in $scenarios) {
            Write-Host "`n▶️  $scenario 테스트 중..." -ForegroundColor Yellow
            k6 run -e SCENARIO=$scenario --out json="$outputDir/${scenario}_$timestamp.json" k6-single-api-test.js
            Start-Sleep -Seconds 5
        }
    }
    default {
        Write-Host "❌ 알 수 없는 테스트 타입: $TestType" -ForegroundColor Red
        Write-Host "`n사용 가능한 옵션:" -ForegroundColor Yellow
        Write-Host "  simple   - 간단한 테스트 (기본값)" -ForegroundColor Gray
        Write-Host "  full     - 종합 테스트" -ForegroundColor Gray
        Write-Host "  sido     - 시도 조회만" -ForegroundColor Gray
        Write-Host "  gugun    - 구군 조회만" -ForegroundColor Gray
        Write-Host "  dong     - 동 조회만" -ForegroundColor Gray
        Write-Host "  apt      - 아파트 조회만" -ForegroundColor Gray
        Write-Host "  aptdong  - 아파트 동 조회만" -ForegroundColor Gray
        Write-Host "  all      - 모든 개별 API 테스트" -ForegroundColor Gray
        exit 1
    }
}

Write-Host "`n" + "=" * 60 -ForegroundColor Gray
Write-Host "✅ 테스트 완료!" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "`n📊 결과 파일이 '$outputDir' 디렉토리에 저장되었습니다." -ForegroundColor Cyan

# 결과 파일 목록 표시
Write-Host "`n생성된 파일:" -ForegroundColor Yellow
Get-ChildItem -Path $outputDir -Filter "*$timestamp*" | ForEach-Object {
    Write-Host "  📄 $($_.Name)" -ForegroundColor Gray
}

Write-Host "`n💡 팁:" -ForegroundColor Yellow
Write-Host "  - Docker 리소스 모니터링: docker stats" -ForegroundColor Gray
Write-Host "  - 애플리케이션 로그: docker compose logs -f app" -ForegroundColor Gray
Write-Host "  - 다른 테스트 실행: .\run-k6-test.ps1 [simple|full|apt|all]" -ForegroundColor Gray

