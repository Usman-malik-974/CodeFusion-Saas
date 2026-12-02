const jwt = require("jsonwebtoken");

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";
const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000; // 15 minutes
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

const getAccessSecret = () => process.env.JWT_SECRET;
const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || `${process.env.JWT_SECRET}_refresh_secret`;

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      type: "access",
      tokenVersion: user.tokenVersion || 0,
    },
    getAccessSecret(),
    {
      algorithm: "HS256",
      expiresIn: ACCESS_TOKEN_EXPIRY,
    }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      type: "refresh",
      tokenVersion: user.tokenVersion || 0,
    },
    getRefreshSecret(),
    {
      algorithm: "HS256",
      expiresIn: REFRESH_TOKEN_EXPIRY,
    }
  );
};

const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, getAccessSecret(), {
    algorithms: ["HS256"],
  });
  if (decoded.type && decoded.type !== "access") {
    throw new Error("Invalid token type");
  }
  return decoded;
};

const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret(), {
    algorithms: ["HS256"],
  });
  if (decoded.type !== "refresh") {
    throw new Error("Invalid token type");
  }
  return decoded;
};

const getBaseCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax");
  const secure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : isProd || sameSite === "none";

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
  };
};

const getCookieOptions = (maxAge) => ({
  ...getBaseCookieOptions(),
  maxAge,
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("token", accessToken, getCookieOptions(ACCESS_COOKIE_MAX_AGE));
  res.cookie(
    "refreshToken",
    refreshToken,
    getCookieOptions(REFRESH_COOKIE_MAX_AGE)
  );
};

const clearAuthCookies = (res) => {
  const clearOptions = getBaseCookieOptions();
  res.clearCookie("token", clearOptions);
  res.clearCookie("refreshToken", clearOptions);
};

const parseCookies = (cookieHeader) => {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return cookies;

  cookieHeader.split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  });
  return cookies;
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
  parseCookies,
};
