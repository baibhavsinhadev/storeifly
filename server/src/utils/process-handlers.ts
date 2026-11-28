import type { Server } from "node:http";
import gracefulShutdown from "./graceful-shutdown.js";

const registerProcessHandlers = (server: Server) => {
  process.on("SIGTERM", () => {
    gracefulShutdown(server, "SIGTERM");
  });

  process.on("SIGINT", () => {
    gracefulShutdown(server, "SIGINT");
  });

  process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
    gracefulShutdown(server, "uncaughtException");
  });

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Promise Rejection:", reason);
    gracefulShutdown(server, "unhandledRejection");
  });
};

export default registerProcessHandlers;
