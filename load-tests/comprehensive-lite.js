import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const apiLatencyTrend = new Trend('api_latency');
const errorRate = new Rate('errors');

// Test configuration (Shortened for quick demo)
export const options = {
  stages: [
    { duration: '20s', target: 100 }, // Ramp to 100 VUs
    { duration: '40s', target: 100 }, // Stay at 100 VUs
    { duration: '20s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // Adjusted for Dev mode
    http_req_failed: ['rate<0.05'],
    api_latency: ['p(95)<500'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://[::1]:3000';

const scenarios = {
  get_clients_pagination: { weight: 70, endpoint: '/api/clients', params: { page: 1, limit: 20 } },
  get_clients_filtered: { weight: 20, endpoint: '/api/clients', params: { page: 1, limit: 20, segment: 'Retail', status: 'Active' } },
  get_clients_search: { weight: 10, endpoint: '/api/clients', params: { page: 1, limit: 20, search: 'Client' } }
};

export default function () {
  const scenario = selectScenario();
  const queryParams = Object.entries(scenario.params).map(([k,v]) => `${k}=${v}`).join('&');
  const url = `${BASE_URL}${scenario.endpoint}?${queryParams}`;

  const response = http.get(url);

  apiLatencyTrend.add(response.timings.duration);

  const checkResult = check(response, {
    'status is 200': (r) => r.status === 200,
    'has data array': (r) => {
      try {
        const data = JSON.parse(r.body);
        return Array.isArray(data.data);
      } catch (e) { return false; }
    },
  });

  errorRate.add(!checkResult);
  sleep(0.5); // Fast iterative testing
}

function selectScenario() {
  const totalWeight = Object.values(scenarios).reduce((sum, s) => sum + s.weight, 0);
  let random = Math.random() * totalWeight;
  for (const s of Object.values(scenarios)) {
    random -= s.weight;
    if (random <= 0) return s;
  }
  return scenarios.get_clients_pagination;
}
