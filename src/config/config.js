import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().default(4000),

  SERVICE_NAME: z.string().default("paynetics-service"),

  MONGODB_URI: z.string().min(1),

  INTERNAL_JWT_SECRET: z.string().min(16),
  INTERNAL_JWT_ISSUER: z.string().default("main-backend"),
  INTERNAL_JWT_AUDIENCE: z.string().default("paynetics-service"),
  JWT_EXPIRES_IN: z.string().default("15m"),

  PAYNETICS_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
  PAYNETICS_BASE_URL: z.string().url().default("https://api.paynetics.io"),
  PAYNETICS_API_KEY: z.string().optional(),
  PAYNETICS_MERCHANT_ID: z.string().optional(),
  PAYNETICS_SIGNING_SECRET: z.string().optional(),

  LOG_LEVEL: z.string().default("debug"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:", result.error.format());
  process.exit(1);
}

const config = result.data;

export default config;
