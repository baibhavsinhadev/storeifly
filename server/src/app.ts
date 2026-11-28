import express, { type Express } from "express";

import { TRUST_PROXY } from "./configs/server.config.js";
import corsMiddleware from "./configs/cors.js";

import securityMiddleware from "./middlewares/security.middleware.js";
import apiLimiter from "./middlewares/rate-limit.middleware.js";
import notFoundMiddleware from "./middlewares/not-found.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

import apiRoutes from "./routes/routes.js";

const app: Express = express();

// Application configuration
if (TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

// Global middleware
app.use(securityMiddleware);
app.use(corsMiddleware);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// API middleware and routes
app.use("/api", apiLimiter);
app.use("/api/v1", apiRoutes);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
