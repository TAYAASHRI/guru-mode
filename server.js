// A very small web server for the app. No packages to install and no secret keys.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Only these files can be requested.
const FILES = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/styles.css': ['styles.css', 'text/css'],
  '/lesson.js': ['lesson.js', 'text/javascript'],
  '/matcher.js': ['matcher.js', 'text/javascript'],
  '/fractions.js': ['fractions.js', 'text/javascript'],
  '/water.js': ['water.js', 'text/javascript'],
  '/voice.js': ['voice.js', 'text/javascript'],
  '/game.js': ['game.js', 'text/javascript'],
  '/lab.js': ['lab.js', 'text/javascript'],
  '/app.js': ['app.js', 'text/javascript']
};

const server = http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  const file = Object.prototype.hasOwnProperty.call(FILES, url) ? FILES[url] : null;
  if (!file || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }
  fs.readFile(path.join(__dirname, file[0]), (error, body) => {
    if (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Could not read the file');
      return;
    }
    response.writeHead(200, {
      'Content-Type': `${file[1]}; charset=utf-8`,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Guru Mode is running at http://localhost:${PORT}`);
});

// Lets "docker compose down" stop the app quickly.
process.on('SIGTERM', () => process.exit(0));
process.on('SIGINT', () => process.exit(0));
