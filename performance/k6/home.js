import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,          // 10 usuarios concurrentes
  duration: '1m',   // durante 1 minuto

  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {

  const res = http.get('https://playground.calidadsinhumo.com/');

  check(res, {
    'Status 200': (r) => r.status === 200,
    'Tiempo menor a 2 segundos': (r) => r.timings.duration < 2000,
  });

  sleep(1);
}