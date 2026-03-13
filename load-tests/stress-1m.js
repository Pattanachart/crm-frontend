import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const apiLatency = new Trend('api_latency');

export const options = {
  stages: [
    { duration: '30s', target: 500 }, // Rapidly ramp to 500 users
    { duration: '1m', target: 500 },  // Maintain stress for 1 minute
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // Goal: p95 < 500ms even under stress
    http_req_failed: ['rate<0.01'],   // Goal: < 1% error
  },
};

// Use IPv6 loopback if IPv4 is refused by Nuxt/Node
const BASE_URL = __ENV.BASE_URL || 'http://[::1]:3000';

export default function () {
  // Randomly access different pages within the 1,000,000 record set
  const randomPage = Math.floor(Math.random() * 50000) + 1; 
  const url = `${BASE_URL}/api/clients?page=${randomPage}&limit=20`;

  const res = http.get(url);

  apiLatency.add(res.timings.duration);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'total records is 1M': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.pagination.total === 1000000;
      } catch(e) { return false; }
    },
  });

  // Small sleep to simulate user think-time between clicks
  sleep(0.5);
}
