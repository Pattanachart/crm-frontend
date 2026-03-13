import http from "k6/http";
import { sleep, check } from "k6";

export const options = {
  scenarios: {
    
    // Users browsing client pages
    pagination_users: {
      executor: "constant-vus",
      vus: 200,
      duration: "2m",
      exec: "browseClients",
    },

    // Users searching clients
    search_users: {
      executor: "constant-vus",
      vus: 150,
      duration: "2m",
      exec: "searchClients",
    },

    // Random navigation (power users)
    random_users: {
      executor: "constant-vus",
      vus: 150,
      duration: "2m",
      exec: "randomNavigation",
    },

  },

  thresholds: {
    http_req_failed: ["rate<0.01"],   // <1% errors
    http_req_duration: ["p(95)<200"], // p95 <200ms
  }
};

// Use IPv6 loopback for local testing
const BASE_URL = __ENV.BASE_URL || "http://[::1]:3000/api/clients";

// ------------------------------------------------
// Scenario 1: Normal pagination browsing
// ------------------------------------------------

export function browseClients() {

  const page = Math.floor(Math.random() * 50000) + 1;

  const res = http.get(`${BASE_URL}?page=${page}&limit=20`);

  check(res, {
    "status 200": (r) => r.status === 200,
  });

  sleep(Math.random() * 2);
}

// ------------------------------------------------
// Scenario 2: Search users
// ------------------------------------------------

export function searchClients() {

  const names = ["john", "anna", "michael", "david", "lee", "chan"];

  const search = names[Math.floor(Math.random() * names.length)];

  const res = http.get(
    `${BASE_URL}?search=${search}&page=1&limit=20`
  );

  check(res, {
    "status 200": (r) => r.status === 200,
  });

  sleep(Math.random() * 3);
}

// ------------------------------------------------
// Scenario 3: Random CRM navigation
// ------------------------------------------------

export function randomNavigation() {

  const page = Math.floor(Math.random() * 50000) + 1;

  const segments = ["Retail", "HNW", "Institutional"];
  const segment = segments[Math.floor(Math.random() * segments.length)];

  const res = http.get(
    `${BASE_URL}?page=${page}&limit=20&segment=${segment}`
  );

  check(res, {
    "status 200": (r) => r.status === 200,
  });

  sleep(Math.random() * 2);
}
