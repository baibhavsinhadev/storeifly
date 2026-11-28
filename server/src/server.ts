import "dotenv/config";
import http from "node:http";

import app from "./app.js";

import { PORT, NODE_ENV } from "./configs/server.config.js";
import registerProcessHandlers from "./utils/process-handlers.js";

const server = http.createServer(app);

// Register process handlers
registerProcessHandlers(server);

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${NODE_ENV} mode`);
});
