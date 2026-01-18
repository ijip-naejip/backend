FROM eclipse-temurin:17-jdk-alpine

WORKDIR /app

# Gradle 관련 파일 복사
COPY gradlew .
COPY gradle/ gradle/
COPY build.gradle .
COPY settings.gradle .

# Gradle wrapper 실행 권한
RUN chmod +x gradlew

# 의존성 다운로드 (캐시 활용)
RUN ./gradlew dependencies || true

# 소스 코드 복사
COPY src/ src/

# 빌드
RUN ./gradlew clean build -x test

# 실행
CMD ["java", "-jar", "build/libs/home-0.0.1-SNAPSHOT.jar"]
