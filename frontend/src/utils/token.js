import { jwtDecode } from "jwt-decode";

/**
 * Returns epoch ms when the JWT expires, or null if unknown.
 */
export function getAccessTokenExpiryMs(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const payload = jwtDecode(token);
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isAccessTokenExpired(token) {
  const exp = getAccessTokenExpiryMs(token);
  if (exp == null) return false;
  return Date.now() >= exp - 5000;
}
