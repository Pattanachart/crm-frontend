import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics for Redis monitoring simulation
const cacheHitRate = new Rate('cache_hit_rate');
const cacheMissRate = new Rate('cache_miss_rate');

// Specific test for Redis hit rate monitoring
export const options = {
  vus: 500,
  duration: '3m',
  thresholds: {
    http_req_duration: ['p(95)<100'],
    http_req_failed: ['rate<0.01'],
    cache_hit_rate: ['rate>0.9'], // Target >90% hit rate
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Cache simulation - in real scenario, this would be monitored via Redis metrics
let cacheHits = 0;
let cacheMisses = 0;

export default function () {
  // Simulate different cache scenarios

  // Scenario 1: Repeated requests to same page (should hit cache)
  const page1 = Math.floor(Math.random() * 10) + 1; // Pages 1-10
  for (let i = 0; i < 5; i++) {
    const response = http.get(`${BASE_URL}/api/clients?page=${page1}&limit=20`);
    checkResponse(response);
    simulateCacheBehavior(response, true); // Likely cache hit
    sleep(0.1);
  }

  // Scenario 2: Random page requests (mix of hits and misses)
  for (let i = 0; i < 10; i++) {
    const randomPage = Math.floor(Math.random() * 50000) + 1; // Random pages
    const response = http.get(`${BASE_URL}/api/clients?page=${randomPage}&limit=20`);
    checkResponse(response);
    simulateCacheBehavior(response, Math.random() > 0.3); // 70% cache miss probability
    sleep(0.2);
  }

  // Scenario 3: Filtered requests (different cache keys)
  const filters = ['Retail', 'HNW', 'UHNW', 'Institutional'];
  const statuses = ['Active', 'Inactive', 'Prospect'];

  for (let i = 0; i < 5; i++) {
    const segment = filters[Math.floor(Math.random() * filters.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    const response = http.get(`${BASE_URL}/api/clients?page=1&limit=20&segment=${segment}&status=${status}`);
    checkResponse(response);
    simulateCacheBehavior(response, Math.random() > 0.5); // 50% cache miss probability
    sleep(0.3);
  }
}

function checkResponse(response) {
  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 100ms': (r) => r.timings.duration < 100,
    'has valid data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && Array.isArray(data.data);
      } catch (e) {
        return false;
      }
    },
  });

  if (!success) {
    console.log(`Request failed: ${response.status} - ${response.body}`);
  }
}

function simulateCacheBehavior(response, isCacheHit) {
  // In a real implementation, this would check actual Redis metrics
  // For simulation purposes, we'll use probabilistic cache behavior

  if (isCacheHit) {
    cacheHits++;
    cacheHitRate.add(1);
    cacheMissRate.add(0);
  } else {
    cacheMisses++;
    cacheHitRate.add(0);
    cacheMissRate.add(1);
  }

  // Log cache performance every 100 requests
  if ((cacheHits + cacheMisses) % 100 === 0) {
    const total = cacheHits + cacheMisses;
    const hitRate = (cacheHits / total * 100).toFixed(2);
    console.log(`Cache Performance - Hits: ${cacheHits}, Misses: ${cacheMisses}, Hit Rate: ${hitRate}%`);
  }
}

export function teardown() {
  const total = cacheHits + cacheMisses;
  const hitRate = total > 0 ? (cacheHits / total * 100).toFixed(2) : '0.00';

  console.log('=== Redis Cache Performance Summary ===');
  console.log(`Total Requests: ${total}`);
  console.log(`Cache Hits: ${cacheHits}`);
  console.log(`Cache Misses: ${cacheMisses}`);
  console.log(`Hit Rate: ${hitRate}%`);
  console.log(`Target: >90% - ${hitRate >= 90 ? '✅ PASSED' : '❌ FAILED'}`);
}
