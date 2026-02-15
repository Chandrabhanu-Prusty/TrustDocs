import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import routes from "./routes/index.js";
import userRouter from "./routes/user.routes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { config } from "./config/index.js";
import { logger } from "./utils/logger.js";
import { LANGUAGE_NAMES } from "./config/languages.js";

dotenv.config();

const app = express();

/**

* Middleware
  */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**

* Routes
  */
app.use("/api", routes);          // Main API routes
app.use("/api/user", userRouter); // User routes
app.use("/api/chat", chatRoutes); // Chat routes

/**

* Health / Root check (optional)
  */
app.get("/", (req, res) => {
  res.send("TrustDocs Backend Running");
});

/**

* 404 handler
  */
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.path} not found`,
  });
});

/**

* Error handler
  */
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: "Internal Server Error",
    message: err.message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

/**

* Start server
  */
const PORT = config?.port || process.env.PORT || 3000;

app.listen(PORT, () => {
  logger?.server?.(`TrustDocs backend running on port ${PORT}`) ||
    console.log(`Server running on port ${PORT}`);

  console.log("API endpoints:");
  console.log("   POST /api/upload - Upload PDF");
  console.log("   POST /api/ask - Ask question");
  console.log("   GET  /api/health - Health check");
  console.log("   GET  /api/summary - Get summary");

  console.log("");
  console.log("🇮🇳 Indian languages support: ENABLED");
  console.log(`   - ${Object.values(LANGUAGE_NAMES).join(", ")}`);
  console.log("💬 Hinglish/Tanglish/Mixed: SUPPORTED");
  console.log("♿ Accessibility mode: ENABLED");
  console.log("🛡️ Structured outputs: ENABLED");
  console.log("");

  console.log(`Environment: ${config?.nodeEnv}`);
  console.log(`LLM Model: ${config?.ollama?.llmModel}`);
  console.log(`Embed Model: ${config?.ollama?.embedModel}`);
});

/**

* Graceful shutdown
  */
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  process.exit(0);
});
