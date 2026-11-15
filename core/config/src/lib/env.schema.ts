import * as Joi from 'joi';

export const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  ADMIN_PORT: Joi.number().default(3001),

  MONGODB_URI: Joi.string().required(),

  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('1h'),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  CORS_ORIGINS: Joi.string().default('http://localhost:4200'),

  MAIL_HOST: Joi.string().optional(),
  MAIL_PORT: Joi.number().default(587),
  MAIL_USER: Joi.string().optional(),
  MAIL_PASS: Joi.string().optional(),
  MAIL_FROM: Joi.string().default('noreply@example.com'),

  AWS_REGION: Joi.string().optional(),
  AWS_ACCESS_KEY_ID: Joi.string().optional(),
  AWS_SECRET_ACCESS_KEY: Joi.string().optional(),
  AWS_S3_BUCKET: Joi.string().optional(),

  PDF_STORAGE_DRIVER: Joi.string().valid('local', 's3').default('local'),
  PDF_STORAGE_PATH: Joi.string().default('storage/pdf-books'),
  PDF_MAX_FILE_SIZE_MB: Joi.number().min(1).max(200).default(30),

  WEB_APP_URL: Joi.string().uri().default('http://localhost:4200'),

  API_URL: Joi.string().uri().default('http://localhost:3000/api'),
  GOOGLE_CLIENT_ID: Joi.string().optional(),
  GOOGLE_CLIENT_SECRET: Joi.string().optional(),

  STUDY_APP_URL: Joi.string().uri().default('http://localhost:4300'),
  ANTHROPIC_API_KEY: Joi.string().optional(),
  ANTHROPIC_MODEL: Joi.string().default('claude-haiku-5-5'),
  SENTENCES_DAILY_LIMIT: Joi.number().min(1).default(50),
});
