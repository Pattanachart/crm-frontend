import http from 'k6/http';
export default function() {
  const res = http.get('http://127.0.0.1:3000/api/test');
  console.log('Status: ' + res.status);
  console.log('Body: ' + res.body);
}
