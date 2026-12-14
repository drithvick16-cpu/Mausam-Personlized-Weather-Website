import { createRemoteJWKSet, jwtVerify } from 'jose';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim() || '408602543794-9a64d7qutqhg0d7roenf645efn03a15q.apps.googleusercontent.com';
const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export default async function handler(request) {
  if (request.method === 'GET') {
    return json({ clientId: GOOGLE_CLIENT_ID });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  let credential;
  try {
    const body = await request.json();
    credential = typeof body.credential === 'string' ? body.credential : '';
  } catch {
    return json({ error: 'A JSON credential is required.' }, 400);
  }

  if (!credential || credential.length > 12000) {
    return json({ error: 'A valid Google credential is required.' }, 400);
  }

  try {
    const { payload } = await jwtVerify(credential, GOOGLE_JWKS, {
      audience: GOOGLE_CLIENT_ID,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      requiredClaims: ['sub', 'exp', 'iat']
    });

    if (typeof payload.sub !== 'string' || !payload.sub) {
      return json({ error: 'Google did not provide a valid account identifier.' }, 401);
    }

    return json({
      id: payload.sub,
      email: payload.email_verified === true && typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : ''
    });
  } catch (error) {
    console.warn('Google ID token verification failed.', error && error.code ? error.code : error);
    return json({ error: 'Google sign-in could not be verified. Please try again.' }, 401);
  }
}
