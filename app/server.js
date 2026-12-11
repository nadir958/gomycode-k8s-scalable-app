const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_ENV = process.env.APP_ENV || 'development';
const DATA_DIR = process.env.DATA_DIR || '/data';
const DATA_FILE = path.join(DATA_DIR, 'visits.txt');

app.get('/', (req, res) => {
  let count = 1;
  try {
    if (fs.existsSync(DATA_FILE)) {
      count = parseInt(fs.readFileSync(DATA_FILE, 'utf8'), 10) + 1;
    }
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, String(count));
  } catch (err) {
    console.error('Storage error:', err.message);
  }
  res.json({
    app: 'scalable-web-app',
    env: APP_ENV,
    visits: count,
    pod: process.env.HOSTNAME || 'local'
  });
});

app.get('/healthz', (req, res) => res.status(200).send('OK'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${APP_ENV})`);
});
