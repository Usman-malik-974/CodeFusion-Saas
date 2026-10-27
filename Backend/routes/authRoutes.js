const express = require("express");
const router = express.Router();

const {
  loginUser,
  refreshTokenUser,
  logoutUser,
  signupUser,
  requestPasswordReset,
  resetPassword,
} = require("../controllers/authController");
const authenticateToken = require("../middlewares/authenticateToken");

router.post("/login", loginUser);
router.post("/refresh", refreshTokenUser);
router.post("/logout", logoutUser);
router.post("/reqpassreset", requestPasswordReset);
router.post("/signup", authenticateToken, signupUser);
router.post("/resetpass", resetPassword);

module.exports = router;
