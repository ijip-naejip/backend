import http from 'k6/http';
import { check, sleep } from 'k6';

// 간단한 부하 테스트 설정
export const options = {
  stages: [
    { duration: '1m', target: 20 },    // 20명으로 1분간 증가
    { duration: '2m', target: 20 },    // 20명 유지
    { duration: '30s', target: 0 },    // 종료
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000'], // 95%는 2초 이내
    'http_req_failed': ['rate<0.05'],    // 에러율 5% 미만
  },
};

const BASE_URL = 'http://localhost:8080';

export default function () {
  // 1. 전국 시도 조회
  const sido = http.get(`${BASE_URL}/api/v1/area?minLat=32.06724539643228&maxLat=39.99355718564983&minLng=118.80312073184274&maxLng=133.01754420517625&scope=SIDO`);
  check(sido, { '시도 조회 성공': (r) => r.status === 200 });
  sleep(0.5);

  // 2. 법정구별 조회
  const gugun = http.get(`${BASE_URL}/api/v1/area?minLat=37.49871773415436&maxLat=37.62075338220683&minLng=126.9208697243601&maxLng=127.14891619291343&scope=GUGUN`);
  check(gugun, { '구군 조회 성공': (r) => r.status === 200 });
  sleep(0.5);

  // 3. 동별 조회
  const dong = http.get(`${BASE_URL}/api/v1/area?minLat=37.548150910668845&maxLat=37.57868493082855&minLng=126.9543870964671&maxLng=127.01138028658184&scope=DONG`);
  check(dong, { '동 조회 성공': (r) => r.status === 200 });
  sleep(0.5);

  // 4. 아파트별 조회
  const apt = http.get(`${BASE_URL}/api/v1/area?minLat=37.50278104622462&maxLat=37.518014583228776&minLng=127.10787169229101&maxLng=127.1363764109202&scope=APT`);
  check(apt, { '아파트 조회 성공': (r) => r.status === 200 });
  sleep(0.5);

  // 5. 아파트 동별 조회
  const aptDong = http.get(`${BASE_URL}/api/v1/area?minLat=37.512940384047226&maxLat=37.51674808814872&minLng=127.12975595285113&maxLng=127.13688312275038&scope=APT_DONG`);
  check(aptDong, { '아파트 동 조회 성공': (r) => r.status === 200 });

  sleep(1);
}

