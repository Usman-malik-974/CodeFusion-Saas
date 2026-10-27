const { ContestParticipation } = require("../models/index");
const {
  verifyAccessToken,
  verifyRefreshToken,
  parseCookies,
} = require("./tokenUtils");

const getUserId = (token, cookieHeader) => {
  const cookies = parseCookies(cookieHeader);
  const accessToken =
    cookies.token || (token && token !== "null" && token !== "undefined" ? token : null);

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      return decoded.id;
    } catch {
      // Fallback to refreshToken cookie if access token expired during contest
    }
  }

  if (cookies.refreshToken) {
    try {
      const decodedRefresh = verifyRefreshToken(cookies.refreshToken);
      return decodedRefresh.id;
    } catch {
      return null;
    }
  }

  return null;
};

const handleFullScreenChange = async (contestId, token, cookieHeader) => {
  try {
    const userId = getUserId(token, cookieHeader);
    if (!userId || !contestId) return;

    await ContestParticipation.findOneAndUpdate(
      {
        userId,
        contestId,
      },
      { $inc: { fullScreenSwitch: 1 } }
    );
  } catch (err) {
    console.error("Error recording fullscreen change:", err.message);
  }
};

const handleTabSwitch = async (contestId, token, cookieHeader) => {
  try {
    const userId = getUserId(token, cookieHeader);
    if (!userId || !contestId) return;

    await ContestParticipation.findOneAndUpdate(
      {
        userId,
        contestId,
      },
      { $inc: { tabSwitch: 1 } }
    );
  } catch (err) {
    console.error("Error recording tab switch:", err.message);
  }
};

module.exports = { handleFullScreenChange, handleTabSwitch };
