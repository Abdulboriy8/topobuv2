import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!SECRET || SECRET === 'replace-this-with-a-long-random-secret') {
  console.warn(
    '\n[topobuv-backend] WARNING: JWT_SECRET is not set (or is still the placeholder value).\n' +
      "Set a real secret in your .env file before deploying anywhere real users can reach.\n"
  );
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, SECRET || 'dev-only-insecure-secret', {
    expiresIn: EXPIRES_IN,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET || 'dev-only-insecure-secret');
}
