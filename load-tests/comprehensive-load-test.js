import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const apiLatencyTrend = new Trend('api_latency');
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  scenarios: {
    // Ramp up to 1000 VUs over 5 minutes, hold for 10 minutes, then ramp down
    ramping_load: {
      executor: 'ramping-vus',
      stages: [
        { duration: '5m', target: 1000 },
        { duration: '10m', target: 1000 },
        { duration: '5m', target: 0 },
      ],
      tags: { test_type: 'ramping' },
    },
    // Constant load at 1000 VUs for 5 minutes
    constant_load: {
      executor: 'constant-vus',
      vus: 1000,
      duration: '5m',
      startTime: '20m', // Start after ramping test
      tags: { test_type: 'constant' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<100'], // 95% of requests should be < 100ms
    http_req_failed: ['rate<0.01'], // Error rate < 1%
    http_reqs: ['rate>1000'], // Throughput > 1000 req/sec
    api_latency: ['p(95)<100'], // Custom metric
    errors: ['rate<0.01'], // Custom error rate
  },
};

// Base URL configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Test scenarios
const scenarios = {
  get_clients_pagination: {
    weight: 70, // 70% of requests
    endpoint: '/api/clients',
    params: { page: 1, limit: 20 }
  },
  get_clients_filtered: {
    weight: 20, // 20% of requests
    endpoint: '/api/clients',
    params: { page: 1, limit: 20, segment: 'Retail', status: 'Active' }
  },
  get_clients_search: {
    weight: 10, // 10% of requests
    endpoint: '/api/clients',
    params: { page: 1, limit: 20, search: 'Client' }
  }
};

export default function () {
  // Select scenario based on weights
  const scenario = selectScenario();

  // Build query parameters
  const queryParams = new URLSearchParams(scenario.params).toString();
  const url = `${BASE_URL}${scenario.endpoint}?${queryParams}`;

  const startTime = new Date().getTime();

  const response = http.get(url);

  const endTime = new Date().getTime();
  const latency = endTime - startTime;

  // Record custom metrics
  apiLatencyTrend.add(latency);

  // Check response
  const checkResult = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 100ms': (r) => r.timings.duration < 100,
    'has data array': (r) => {
      try {
        const data = JSON.parse(r.body);
        return Array.isArray(data.data);
      } catch (e) {
        return false;
      }
    },
    'has pagination': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.pagination && typeof data.pagination.total === 'number';
      } catch (e) {
        return false;
      }
    },
  });

  // Record errors
  errorRate.add(!checkResult);

  // Simulate realistic user behavior
  sleep(Math.random() * 2 + 0.5); // Random sleep between 0.5-2.5 seconds
}

// Helper function to select scenario based on weights
function selectScenario() {
  const totalWeight = Object.values(scenarios).reduce((sum, s) => sum + s.weight, 0);
  let random = Math.random() * totalWeight;

  for (const [key, scenario] of Object.entries(scenarios)) {
    random -= scenario.weight;
    if (random <= 0) {
      return scenario;
    }
  }

  return scenarios.get_clients_pagination; // fallback
}

// Setup function - runs before the test starts
export function setup() {
  console.log('Starting load test for CRM API');
  console.log(`Target URL: ${BASE_URL}`);
  console.log('Test will run with multiple scenarios to simulate real usage patterns');

  return { timestamp: new Date().toISOString() };
}

// Teardown function - runs after the test completes
export function teardown(data) {
  console.log(`Load test completed at ${new Date().toISOString()}`);
  console.log(`Started at: ${data.timestamp}`);
}
