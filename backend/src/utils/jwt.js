import jwt from "jsonwebtoken";

function accessSecret() {
  const s = process.env.ACCESS_TOKEN_SECRET;
  if (!s || String(s).trim().length < 8) {
    throw new Error(
      "ACCESS_TOKEN_SECRET must be set in backend/.env (at least 8 characters)"
    );
  }
  return s;
}

function refreshSecret() {
  const s = process.env.REFRESH_TOKEN_SECRET;
  if (!s || String(s).trim().length < 8) {
    throw new Error(
      "REFRESH_TOKEN_SECRET must be set in backend/.env (at least 8 characters)"
    );
  }
  return s;
}

const JWT_ALG = "HS256";

/**
 * Create access token. Payload ids must be strings (JWT JSON cannot carry ObjectId safely).
 */
export function signAccessToken(payload) {
  return jwt.sign(payload, accessSecret(), {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1d",
    algorithm: JWT_ALG,
  });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, refreshSecret(), {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "10d",
    algorithm: JWT_ALG,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, accessSecret(), { algorithms: [JWT_ALG] });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, refreshSecret(), { algorithms: [JWT_ALG] });
}
