const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/analytics/summary',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (d) => { data += d; });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data.substring(0, 500));
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.requestError = e.message;
  console.log('Error:', e.message);
  process.exit(1);
});

req.end();
