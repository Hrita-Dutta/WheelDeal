export const parseJwtPayload = (token) => {
  if (!token || typeof token !== "string") return null;

  try {
    const [, payload] = token.split(".");
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const decoded = window.atob(padded);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

export const getTokenExpiryMs = (token) => {
  const payload = parseJwtPayload(token);
  const exp = Number(payload?.exp);

  if (!exp) return null;
  return exp * 1000;
};

export const isTokenExpired = (token) => {
  const expiryMs = getTokenExpiryMs(token);
  if (!expiryMs) return true;

  return Date.now() >= expiryMs;
};
