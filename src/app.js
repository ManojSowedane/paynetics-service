import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";

import config from "./config/config.js";
import logger from "#logger";
import connectDB from "./database/index.js";
import AppError from "./shared/errors/app.error.js";
import requestIdMiddleware from "./middlewares/requestId.middleware.js";
import routes from "./routes/index.js";
const app = express();

app.disable("x-powered-by");
app.use(requestIdMiddleware);

app.use(helmet());
app.use(cors());
app.use(compression());

app.use(express.json({ limit: "1mb" }));
app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith("/api/webhooks/paynetics")) {
        req.rawBody = Buffer.from(buf);
      }
    },
  }),
);

app.use(express.urlencoded({ extended: true }));

// app.get("/test-error", (req, res, next) => {
//   next(new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND"));
// });

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: config.SERVICE_NAME,
    status: "healthy",
  });
});
app.use("/api", routes);
app.use((err, req, res, next) => {
  res.status(404).send(new AppError(err.message, err.statusCode));
});

let server;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(config.PORT, () => {
      logger.info("Service started", {
        port: config.PORT,
        environment: config.NODE_ENV,
      });
    });
  } catch (error) {
    logger.error("Service startup failed", {
      message: error.message,
    });

    process.exit(1);
  }
};

startServer();
