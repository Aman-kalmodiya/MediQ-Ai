const http = require('http');
const { port } = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');
const { initSockets } = require('./src/sockets');

(async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    initSockets(server);
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();