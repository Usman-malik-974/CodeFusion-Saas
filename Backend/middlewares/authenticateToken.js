const { verifyAccessToken, parseCookies } = require("../utils/tokenUtils");

function authenticateToken(req, res, next) {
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

  if (!accessToken) {
    return res.status(401).json({
      error: "Access token missing",
      code: "TOKEN_MISSING",
    });
  }

  try {
    const decoded = verifyAccessToken(accessToken);
    req.user = decoded;
    return next();
  } catch (err) {
    // Return 401 so the frontend interceptor hits POST /api/auth/refresh
    return res.status(401).json({
      error: "Invalid or expired access token",
      code: err.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "TOKEN_INVALID",
    });
  }
}

module.exports = authenticateToken;
