# CRM Load Testing Guide

## Prerequisites
1. k6 installed (✅ Done)
2. CRM application running on localhost:3000
3. Redis instance running (if applicable)

## Test Scripts Created

### 1. `baseline-test.js`
- Basic performance baseline
- 10 VUs for 30 seconds
- Measures current API response times

### 2. `comprehensive-load-test.js`
- Full load testing with ramping scenarios
- Scales from 0 to 1000 VUs over 20 minutes
- Multiple API scenarios (pagination, filtering, search)
- Custom metrics for latency and error rates

### 3. `cache-performance-test.js`
- Focused on Redis cache performance
- Simulates cache hit/miss scenarios
- Measures cache hit rate (target: >90%)

## Running the Tests

### Step 1: Start your CRM application
```bash
cd crm-frontend
npm run dev
```

### Step 2: Run baseline test first
```bash
$env:Path += ";C:\Program Files\k6"
k6 run load-tests/baseline-test.js
```

### Step 3: Run comprehensive load test
```bash
k6 run load-tests/comprehensive-load-test.js
```

### Step 4: Run cache performance test
```bash
k6 run load-tests/cache-performance-test.js
```

## Monitoring Setup

For real Redis monitoring, you would typically:

1. **Enable Redis INFO command** in your application
2. **Add metrics endpoint** that exposes:
   - Cache hit rate: `keyspace_hits / (keyspace_hits + keyspace_misses)`
   - Memory usage
   - Connected clients

3. **Use k6 extensions** or external monitoring tools like:
   - Prometheus + Grafana
   - Redis Exporter
   - Application Performance Monitoring (APM)

## Target Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Latency | <100ms | 95th percentile response time |
| Throughput | >1000 req/sec | HTTP requests per second |
| Error Rate | <1% | Failed request percentage |
| Redis Hit Rate | >90% | Cache effectiveness |

## Interpreting Results

Look for these k6 outputs:
- `http_req_duration`: Response time percentiles
- `http_reqs`: Request rate
- `http_req_failed`: Error rate
- Custom metrics: `api_latency`, `cache_hit_rate`

## Next Steps

After running tests, we'll analyze the results and provide optimization recommendations.
