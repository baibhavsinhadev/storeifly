import type { Server } from "node:http";
import { SHUTDOWN_TIMEOUT } from "../configs/server.config.js";

let isShuttingDown = false;

const gracefulShutdown = (server: Server, signal: string) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down server...`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  forceShutdown.unref();

  server.close((error) => {
    clearTimeout(forceShutdown);

    if (error) {
      console.error("Error during server shutdown:", error);
      process.exitCode = 1;
      return;
    }

    console.log("HTTP server closed successfully.");
    process.exitCode = 0;
  });
};

export default gracefulShutdown;
