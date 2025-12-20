import dotenv from "dotenv";
import Joi from "joi";
import path from "path";

if (process.env.NODE_ENV !== "production") {
  dotenv.config({
    path: path.join(process.cwd(), ".env"),
  });
}

export const ENVIRONMENTS = {
  DEV: "development",
  QA: "qa",
  PROD: "production",
} as const;

const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid(...Object.values(ENVIRONMENTS))
    .default(ENVIRONMENTS.DEV),
  PORT: Joi.number().default(3000),
  FRONTEND_URL: Joi.string().uri().required(),

  // JWT settings
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRATION_MINUTES: Joi.number()
    .default(30)
    .description("minutes after which access tokens expire"),
  JWT_REFRESH_EXPIRATION_DAYS: Joi.number()
    .default(30)
    .description("days after which refresh tokens expire"),
  JWT_RESET_PASSWORD_EXPIRATION_MINUTES: Joi.number()
    .default(10)
    .description("minutes after which reset password token expires"),
  JWT_VERIFY_EMAIL_EXPIRATION_MINUTES: Joi.number()
    .default(10)
    .description("minutes after which verify email token expires"),

  // Email settings
  EMAIL_HOST: Joi.string()
    .required()
    .description("server that will send the emails"),
  EMAIL_PORT: Joi.number()
    .required()
    .description("port to connect to the email server"),
  EMAIL_USERNAME: Joi.string()
    .required()
    .description("username for email server"),
  EMAIL_PASSWORD: Joi.string()
    .required()
    .description("password for email server"),
  EMAIL_FROM: Joi.string()
    .required()
    .description("the from field in the emails sent by the app"),

  // AWS settings
  AWS_ACCESS_KEY_ID: Joi.string().required(),
  AWS_SECRET_ACCESS_KEY: Joi.string().required(),
  AWS_REGION: Joi.string().required(),

  // Rate Limiting settings
  RATE_LIMIT_WINDOW_MS: Joi.number()
    .default(15 * 60 * 1000)
    .description("window size in milliseconds"),
  RATE_LIMIT_MAX_REQUESTS: Joi.number()
    .default(100)
    .description("max number of requests allowed within the window"),
}).unknown();
export const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  const missingFields = error.details.map((detail) => detail.path[0]);
  console.error("❌ Missing required environment variables:", missingFields);
  console.error("Please check your .env file");
  throw new Error(`Config validation error: 
  ${error.message}`);
}

export const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  isDev: envVars.NODE_ENV === ENVIRONMENTS.DEV,
  isQA: envVars.NODE_ENV === ENVIRONMENTS.QA,
  isProd: envVars.NODE_ENV === ENVIRONMENTS.PROD,

  frontend: {
    url: envVars.FRONTEND_URL,
  },

  jwt: {
    secret: envVars.JWT_SECRET,
    accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
    refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    resetPasswordExpirationMinutes:
      envVars.JWT_RESET_PASSWORD_EXPIRATION_MINUTES,
    verifyEmailExpirationMinutes: envVars.JWT_VERIFY_EMAIL_EXPIRATION_MINUTES,
  },

  email: {
    host: envVars.EMAIL_HOST,
    port: envVars.EMAIL_PORT,
    username: envVars.EMAIL_USERNAME,
    password: envVars.EMAIL_PASSWORD,
    from: envVars.EMAIL_FROM,
  },

  aws: {
    accessKeyId: envVars.AWS_ACCESS_KEY_ID,
    secretAccessKey: envVars.AWS_SECRET_ACCESS_KEY,
    region: envVars.AWS_REGION,
  },

  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    maxRequests: envVars.RATE_LIMIT_MAX_REQUESTS,
  },
};
