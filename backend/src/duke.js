import axios from 'axios';
import { createRemoteJWKSet, jwtVerify, SignJWT } from 'jose';
import { env } from './config.js';

let metadataCache = null;
let jwksCache = null;

export async function getOidcMetadata() {
  if (metadataCache) {
    return metadataCache;
  }

  const response = await axios.get(env.DUKE_OIDC_METADATA_URL);
  metadataCache = response.data;
  return metadataCache;
}

export async function getJwks() {
  if (jwksCache) {
    return jwksCache;
  }

  const metadata = await getOidcMetadata();
  jwksCache = createRemoteJWKSet(new URL(metadata.jwks_uri));
  return jwksCache;
}

export async function exchangeCodeForTokens({ code, codeVerifier, redirectUri }) {
  const metadata = await getOidcMetadata();

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code,
    client_id: env.DUKE_CLIENT_ID,
    client_secret: env.DUKE_CLIENT_SECRET,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const response = await axios.post(metadata.token_endpoint, body.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return response.data;
}

export async function verifyIdToken(idToken) {
  const metadata = await getOidcMetadata();
  const jwks = await getJwks();

  const result = await jwtVerify(idToken, jwks, {
    issuer: metadata.issuer,
    audience: env.DUKE_CLIENT_ID,
  });

  return result.payload;
}

export async function fetchUserInfo(accessToken) {
  const metadata = await getOidcMetadata();

  if (!metadata.userinfo_endpoint) {
    return null;
  }

  const response = await axios.get(metadata.userinfo_endpoint, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
}

export async function createAppToken(user) {
  const secret = new TextEncoder().encode(env.APP_JWT_SECRET);

  return new SignJWT({
    sub: user.id || '',
    name: user.name || 'Duke User',
    email: user.email || '',
    avatar: user.avatar || null,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyAppToken(token) {
  const secret = new TextEncoder().encode(env.APP_JWT_SECRET);
  const result = await jwtVerify(token, secret);
  return result.payload;
}