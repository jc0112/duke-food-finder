import dotenv from 'dotenv';

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  PORT: Number(process.env.PORT || 4000),
  DUKE_CLIENT_ID: required('DUKE_CLIENT_ID'),
  DUKE_CLIENT_SECRET: required('DUKE_CLIENT_SECRET'),
  DUKE_OIDC_METADATA_URL: required('DUKE_OIDC_METADATA_URL'),
  APP_JWT_SECRET: required('APP_JWT_SECRET'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  FIREBASE_SERVICE_ACCOUNT_PATH: required('FIREBASE_SERVICE_ACCOUNT_PATH'),
  FIREBASE_STORAGE_BUCKET: required('FIREBASE_STORAGE_BUCKET'),
};