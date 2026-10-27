const { User } = require("../models/index");
const {
  verifyAccessToken,
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
  setAuthCookies,
  clearAuthCookies,
  parseCookies,
} = require("../utils/tokenUtils");

async function authenticateToken(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers["authorization"];
  let headerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (headerToken === "null" || headerToken === "undefined") {
    headerToken = null;
  }

  const accessToken = cookies.token || headerToken;
  const refreshToken = cookies.refreshToken;

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      req.user = decoded;
      return next();
    } catch (err) {
      // If access token is expired and a refreshToken cookie exists, try silent refresh below
      if (!refreshToken) {
        return res.status(403).json({ error: "Invalid or expired token" });
      }
    }
  }

  if (refreshToken) {
    try {
      const decodedRefresh = verifyRefreshToken(refreshToken);
      const user = await User.findById(decodedRefresh.id);
      if (
        !user ||
        (user.tokenVersion || 0) !== (decodedRefresh.tokenVersion || 0)
      ) {
        clearAuthCookies(res);
        return res.status(403).json({ error: "Session expired or revoked" });
      }

      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);
      setAuthCookies(res, newAccessToken, newRefreshToken);

      req.user = {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        type: "access",
        tokenVersion: user.tokenVersion || 0,
      };
      return next();
    } catch (refreshErr) {
      clearAuthCookies(res);
      return res.status(403).json({ error: "Invalid or expired token" });
    }
  }

  return res.status(401).json({ error: "Access token missing" });
}

module.exports = authenticateToken;
