import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend, Rate } from 'k6/metrics';

// 커스텀 메트릭 정의
const errorRate = new Rate('errors');
const sidoTrend = new Trend('sido_duration');
const gugunTrend = new Trend('gugun_duration');
const dongTrend = new Trend('dong_duration');
const aptTrend = new Trend('apt_duration');
const aptDongTrend = new Trend('apt_dong_duration');

// 부하 테스트 시나리오 설정
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // 10명 사용자로 30초간 증가
    { duration: '1m', target: 30 },    // 30명으로 1분간 증가
    { duration: '1m', target: 50 },    // 50명으로 1분간 증가
    { duration: '2m', target: 50 },    // 50명 유지 2분
    { duration: '30s', target: 0 },    // 종료
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'], // 95%는 2초 이내, 99%는 5초 이내
    'http_req_failed': ['rate<0.05'],  // 에러율 5% 미만
    'errors': ['rate<0.1'],            // 전체 에러율 10% 미만
  },
};

const BASE_URL = 'http://localhost:8080';

// API 엔드포인트 정의
const API_ENDPOINTS = {
  sido: {
    name: '전국 시도 조회',
    url: `${BASE_URL}/api/v1/area?minLat=32.06724539643228&maxLat=39.99355718564983&minLng=118.80312073184274&maxLng=133.01754420517625&scope=SIDO`,
    trend: sidoTrend,
  },
  gugun: {
    name: '법정구별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.49871773415436&maxLat=37.62075338220683&minLng=126.9208697243601&maxLng=127.14891619291343&scope=GUGUN`,
    trend: gugunTrend,
  },
  dong: {
    name: '동별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.548150910668845&maxLat=37.57868493082855&minLng=126.9543870964671&maxLng=127.01138028658184&scope=DONG`,
    trend: dongTrend,
  },
  apt: {
    name: '아파트별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.50278104622462&maxLat=37.518014583228776&minLng=127.10787169229101&maxLng=127.1363764109202&scope=APT`,
    trend: aptTrend,
  },
  aptDong: {
    name: '아파트 동별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.512940384047226&maxLat=37.51674808814872&minLng=127.12975595285113&maxLng=127.13688312275038&scope=APT_DONG`,
    trend: aptDongTrend,
  },
};

export default function () {
  // 각 API를 순차적으로 호출
  Object.entries(API_ENDPOINTS).forEach(([key, endpoint]) => {
    const response = http.get(endpoint.url, {
      tags: { name: endpoint.name },
    });

    // 응답 시간 기록
    endpoint.trend.add(response.timings.duration);

    // 응답 검증
    const checkResult = check(response, {
      [`${endpoint.name} - status is 200`]: (r) => r.status === 200,
      [`${endpoint.name} - response time < 3000ms`]: (r) => r.timings.duration < 3000,
      [`${endpoint.name} - has response body`]: (r) => r.body && r.body.length > 0,
    });

    // 에러 카운트
    errorRate.add(!checkResult);

    // 요청 간 짧은 대기
    sleep(0.3);
  });

  // 각 사이클마다 1-2초 대기 (실제 사용자 패턴 시뮬레이션)
  sleep(Math.random() * 1 + 1);
}

// 테스트 결과 요약
export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'summary.json': JSON.stringify(data, null, 2),
  };
}

function textSummary(data, options = {}) {
  const indent = options.indent || '';
  const colors = options.enableColors !== false;

  let summary = '\n' + indent + '='.repeat(60) + '\n';
  summary += indent + '📊 부하 테스트 결과 요약\n';
  summary += indent + '='.repeat(60) + '\n\n';

  // 각 API별 성능 지표
  const apis = ['sido', 'gugun', 'dong', 'apt', 'aptDong'];
  const apiNames = {
    sido: '전국 시도 조회',
    gugun: '법정구별 조회',
    dong: '동별 조회',
    apt: '아파트별 조회',
    aptDong: '아파트 동별 조회',
  };

  apis.forEach((api) => {
    const metricName = `${api}_duration`;
    if (data.metrics[metricName]) {
      const metric = data.metrics[metricName];
      summary += indent + `🔹 ${apiNames[api]}\n`;
      summary += indent + `   평균: ${metric.values.avg.toFixed(2)}ms\n`;
      summary += indent + `   최소: ${metric.values.min.toFixed(2)}ms\n`;
      summary += indent + `   최대: ${metric.values.max.toFixed(2)}ms\n`;
      summary += indent + `   P95: ${metric.values['p(95)'].toFixed(2)}ms\n`;
      summary += indent + `   P99: ${metric.values['p(99)'].toFixed(2)}ms\n\n`;
    }
  });

  // 전체 요청 통계
  if (data.metrics.http_reqs) {
    summary += indent + '📈 전체 요청 통계\n';
    summary += indent + `   총 요청 수: ${data.metrics.http_reqs.values.count}\n`;
    summary += indent + `   요청/초 (RPS): ${data.metrics.http_reqs.values.rate.toFixed(2)}\n\n`;
  }

  // 응답 시간 통계
  if (data.metrics.http_req_duration) {
    const duration = data.metrics.http_req_duration;
    summary += indent + '⏱️  전체 응답 시간\n';
    summary += indent + `   평균: ${duration.values.avg.toFixed(2)}ms\n`;
    summary += indent + `   중앙값: ${duration.values.med.toFixed(2)}ms\n`;
    summary += indent + `   P95: ${duration.values['p(95)'].toFixed(2)}ms\n`;
    summary += indent + `   P99: ${duration.values['p(99)'].toFixed(2)}ms\n\n`;
  }

  // 에러율
  if (data.metrics.http_req_failed) {
    const failRate = (data.metrics.http_req_failed.values.rate * 100).toFixed(2);
    summary += indent + `❌ 실패율: ${failRate}%\n\n`;
  }

  summary += indent + '='.repeat(60) + '\n';
  return summary;
}

