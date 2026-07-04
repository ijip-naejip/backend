# SSAFY Home Backend

부동산/아파트 정보 서비스 백엔드 서버입니다. Spring Boot 기반으로 아파트/지역 정보 조회, 관심 매물, 회원 인증(OAuth2 + JWT), AI 챗봇/리포트 기능을 제공합니다.

## 기술 스택

- **Language / Framework**: Java 17, Spring Boot 3.5.8
- **Persistence**: MyBatis, MySQL
- **Security**: Spring Security, OAuth2 Client, JWT (jjwt)
- **AI**: Spring AI (OpenAI)
- **API 문서**: springdoc-openapi (Swagger UI)
- **Mail**: Spring Boot Starter Mail
- **Build**: Gradle
- **Container**: Docker / Docker Compose
- **부하 테스트**: k6

## 프로젝트 구조

```
src/main/java/com/ssafy/home
├── ai/            # AI 챗봇 및 리포트 기능 (controller/service/mapper/dto)
├── config/        # 공통 설정 (Security, Swagger 등)
├── controller/     # 아파트/지역/회원/관심매물/헬스체크 API
├── dto/           # 요청/응답 DTO
├── filter/        # JWT 인증 필터
├── handler/       # 예외/인증 핸들러
├── mapper/        # MyBatis 매퍼 인터페이스
├── oauth/         # OAuth2 로그인 처리
├── repository/    # 데이터 접근 레이어
├── service/       # 비즈니스 로직
└── util/          # 공통 유틸리티
```

API별 상세 명세는 [APIs/](APIs/) 디렉터리를 참고하세요.

## 실행 방법

### 1. 사전 준비

- JDK 17
- MySQL (로컬 실행 시)
- Docker / Docker Compose (컨테이너 실행 시)

### 2. 환경 변수 설정

`.env.example`을 복사하여 `.env` 파일을 만들고 값을 채워주세요.

```bash
cp .env.example .env
```

| 변수 | 설명 |
| --- | --- |
| `SERVER_PORT` | 서버 포트 (기본 8080) |
| `JWT_SECRET` | JWT 서명 비밀키 |
| `SPRING_DATASOURCE_URL` / `USERNAME` / `PASSWORD` | MySQL 접속 정보 |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth2 로그인 클라이언트 정보 |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | 메일 발송 계정 (Gmail 앱 비밀번호 권장) |
| `OPENAI_API_KEY` | Spring AI(OpenAI) 연동 키 |

### 3. 로컬에서 실행 (Gradle)

```bash
# Windows
gradlew.bat bootRun

# macOS / Linux
./gradlew bootRun
```

빌드 및 테스트:

```bash
./gradlew clean build
```

### 4. Docker Compose로 실행

```bash
docker-compose up --build
```

`.env` 파일이 자동으로 컨테이너에 주입되며, 기본적으로 `8080` 포트로 서비스됩니다.

### 5. API 문서 확인

서버 실행 후 아래 주소에서 Swagger UI를 확인할 수 있습니다.

```
http://localhost:8080/swagger-ui/index.html
```

## 부하 테스트 (k6)

k6 기반 부하 테스트 스크립트와 가이드는 다음 문서를 참고하세요.

- [K6_README.md](K6_README.md)
- [K6_TEST_GUIDE.md](K6_TEST_GUIDE.md)

```bash
# 예시: 단일 API 테스트
k6 run k6-single-api-test.js
```

## 커밋 컨벤션

형식: `<이모지> <type>[(<scope>)]: <설명 (한국어)>`

| type | 이모지 | 설명 |
|------|--------|------|
| `feat` | ✨ | 새 기능 추가 |
| `fix` | 🐛 | 버그 수정 |
| `refactor` | ♻️ | 기능 변화 없는 코드 구조 개선 |
| `chore` | 🔧 | 빌드·설정·의존성·gitignore 등 기타 작업 |
| `docs` | 📝 | 문서 변경 |
| `test` | ✅ | 테스트 추가·수정 |
| `arch` | 🏗️ | 아키텍처 변경 (스키마, 인프라) |
| `perf` | 🚀 | 성능 개선 |

예시:

```
✨ feat(auth): Google OAuth2 로그인 기능 추가
🐛 fix(mapper): DongCodeMapper resultMap 컬럼 누락 수정
📝 docs(api): Swagger 주석 추가 및 태그 표준화
🔧 chore(config): .gitignore에 k6 산출물 추가
```

## 관련 문서

- [AI_REPORT_FEATURE.md](AI_REPORT_FEATURE.md) - AI 리포트 기능 설명
- [docs/AI_PROMPTS_README.md](docs/AI_PROMPTS_README.md) - AI 프롬프트 관리 가이드
- [APIs/](APIs/) - 도메인별 API 명세
