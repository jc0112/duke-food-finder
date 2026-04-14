import express from 'express';
import cors from 'cors';
import {
  createAppToken,
  exchangeCodeForTokens,
  fetchUserInfo,
  verifyAppToken,
  verifyIdToken,
} from './duke.js';
import { env } from './config.js';
import postsRouter from './postsRoutes.js';
import storageRouter from './storageRoutes.js';
import notificationsRouter from './notificationsRoutes.js';

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN,
    credentials: false,
  })
);

app.use(express.json());

app.get('/health', function (req, res) {
  res.json({ ok: true });
});

app.post('/auth/duke/exchange', async function (req, res) {
  try {
    const code = req.body.code;
    const codeVerifier = req.body.codeVerifier;
    const redirectUri = req.body.redirectUri;

    if (!code || !codeVerifier || !redirectUri) {
      return res.status(400).json({
        error: 'Missing code, codeVerifier, or redirectUri',
      });
    }

    const tokens = await exchangeCodeForTokens({
      code: code,
      codeVerifier: codeVerifier,
      redirectUri: redirectUri,
    });

    let claims = null;
    if (tokens.id_token) {
      try {
        claims = await verifyIdToken(tokens.id_token);
      } catch (error) {
        console.warn('verifyIdToken failed:', error.message);
      }
    }

    let userInfo = null;
    if (!claims || !claims.email || !claims.name) {
      try {
        userInfo = await fetchUserInfo(tokens.access_token);
      } catch (error) {
        console.warn('fetchUserInfo failed:', error.message);
      }
    }

    const user = {
      id:
        (claims && claims.sub) ||
        (userInfo && userInfo.sub) ||
        'duke-user',
      name:
        (claims && claims.name) ||
        (userInfo && userInfo.name) ||
        'Duke User',
      email:
        (claims && claims.email) ||
        (userInfo && userInfo.email) ||
        '',
      avatar:
        (claims && claims.picture) ||
        (userInfo && userInfo.picture) ||
        null,
    };

    const appToken = await createAppToken(user);

    return res.json({
      appToken: appToken,
      user: user,
      expiresIn: 7 * 24 * 60 * 60,
    });
  } catch (error) {
    console.error(
      'Duke exchange failed:',
      error.response ? error.response.data : error.message
    );

    return res.status(500).json({
      error: 'Duke token exchange failed',
      detail: error.response ? error.response.data : error.message,
    });
  }
});

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : '';

  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  verifyAppToken(token)
    .then(function (payload) {
      req.user = payload;
      next();
    })
    .catch(function () {
      return res.status(401).json({ error: 'Invalid or expired token' });
    });
}

app.get('/auth/me', requireAuth, function (req, res) {
  res.json({
    user: req.user,
  });
});

app.post('/auth/logout', function (req, res) {
  res.json({ ok: true });
});

app.use('/posts', requireAuth, postsRouter);
app.use('/storage', requireAuth, storageRouter);
app.use('/notifications', requireAuth, notificationsRouter);

app.listen(env.PORT, function () {
  console.log(`FoodShare auth backend running on http://localhost:${env.PORT}`);
});