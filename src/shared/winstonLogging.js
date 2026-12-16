import winston from "winston";
import env from "../config/config.js";

const lineFormat = winston.format.printf(
  ({ timestamp, level, message, ...metadata }) => {
    const details = Object.keys(metadata).length
      ? ` ${JSON.stringify(metadata)}`
      : "";

    return `${timestamp} ${level.toUpperCase()} ${message}${details}`;
  },
);

const logger = winston.createLogger({
  level: env.LOG_LEVEL,

  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss",
    }),
    winston.format.errors({ stack: true }),
    lineFormat,
  ),

  transports: [new winston.transports.Console()],
});

export default logger;
