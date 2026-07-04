import http from 'k6/http';
import { check, sleep } from 'k6';

// 특정 API만 집중 테스트
export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
};

const BASE_URL = 'http://localhost:8080';

// 테스트할 API 선택
const TEST_SCENARIOS = {
    // Health Check
    health: {
        name: 'Health Check',
        url: `${BASE_URL}/`,
    },
    // SIDO: 전국 시도 조회
    sido: {
    name: '전국 시도 조회',
    url: `${BASE_URL}/api/v1/area?minLat=32.06724539643228&maxLat=39.99355718564983&minLng=118.80312073184274&maxLng=133.01754420517625&scope=SIDO`,
    },

    // GUGUN: 법정구별 조회
    gugun: {
    name: '법정구별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.49871773415436&maxLat=37.62075338220683&minLng=126.9208697243601&maxLng=127.14891619291343&scope=GUGUN`,
    },

    // DONG: 동별 조회
    dong: {
    name: '동별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.548150910668845&maxLat=37.57868493082855&minLng=126.9543870964671&maxLng=127.01138028658184&scope=DONG`,
    },

    // APT: 아파트별 조회
    apt: {
    name: '아파트별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.50278104622462&maxLat=37.518014583228776&minLng=127.10787169229101&maxLng=127.1363764109202&scope=APT`,
    },

    // APT_DONG: 아파트 동별 조회
    aptDong: {
    name: '아파트 동별 조회',
    url: `${BASE_URL}/api/v1/area?minLat=37.512940384047226&maxLat=37.51674808814872&minLng=127.12975595285113&maxLng=127.13688312275038&scope=APT_DONG`,
    },
};

// 환경 변수로 테스트할 시나리오 선택 (기본값: apt)
const SCENARIO = __ENV.SCENARIO || 'apt';

export default function () {
  const scenario = TEST_SCENARIOS[SCENARIO];

  if (!scenario) {
    console.error(`Invalid scenario: ${SCENARIO}`);
    return;
  }

  const response = http.get(scenario.url, {
    tags: { name: scenario.name },
  });

  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
    'response time < 2000ms': (r) => r.timings.duration < 2000,
    'response time < 5000ms': (r) => r.timings.duration < 5000,
    'has response body': (r) => r.body && r.body.length > 0,
  });

  if (response.status !== 200) {
    console.error(`❌ ${scenario.name} failed: ${response.status}`);
  }

  sleep(0.5);
}

