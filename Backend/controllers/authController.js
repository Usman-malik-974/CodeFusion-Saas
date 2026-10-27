const { User } = require("../models/index");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { sendWelcomeMail, sendPasswordResetMail } = require("../utils/sendMail");
const isAdmin = require("../utils/isAdmin");
const generatePassword = require("../utils/generatePassword");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
  parseCookies,
} = require("../utils/tokenUtils");

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(401).json({ error: "Please provide all details" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        name: user.fullname,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const refreshTokenUser = async (req, res) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const refreshToken = cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ error: "Refresh token missing" });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    if (!user || (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
      clearAuthCookies(res);
      return res.status(401).json({ error: "Invalid or revoked session" });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    setAuthCookies(res, newAccessToken, newRefreshToken);

    return res.status(200).json({
      message: "Token refreshed successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.fullname,
        role: user.role,
      },
    });
  } catch (err) {
    clearAuthCookies(res);
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }
};

const logoutUser = async (req, res) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.refreshToken) {
      try {
        const decoded = verifyRefreshToken(cookies.refreshToken);
        await User.findByIdAndUpdate(decoded.id, { $inc: { tokenVersion: 1 } });
      } catch {
        // Ignore expired/invalid token during logout
      }
    }
    clearAuthCookies(res);
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    clearAuthCookies(res);
    return res.status(200).json({ message: "Logged out successfully" });
  }
};

const signupUser = async (req, res) => {
  try {
    if (!(await isAdmin(req.user.id))) {
      return res.status(403).json({ error: "Unauthorized Access." });
    }
    const { fullname, email, role, course, session, rollno } = req.body;
    if (!fullname || !email || !role) {
      return res.status(400).json({ error: "All fields are required." });
    }
    if (role === "user") {
      if (!course || !session || !rollno) {
        return res.status(400).json({ error: "Please provide all details." });
      }
    }
    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const newUser = new User({
      fullname,
      email,
      password: hashedPassword,
      role,
    });
    if (role === "user") {
      newUser.course = course;
      newUser.session = session;
      newUser.rollno = rollno;
    }
    let signupres = await newUser.save();
    await sendWelcomeMail({
      to: email,
      fullname,
      email,
      password: plainPassword,
    });
    return res.status(201).json({
      id: signupres._id,
      message: "User created and welcome email sent.",
    });
  } catch (err) {
    if (err.code === 11000 && err.keyPattern?.email) {
      return res.status(409).json({ error: "Email already registered." });
    }
    if (err.name === "ValidationError") {
      const field = Object.keys(err.errors)[0];
      const errorMessage = err.errors[field].message;
      return res.status(400).json({ error: errorMessage });
    }
    console.error("Signup Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }

    const user = await User.findOne({ email });

    // Prevent user enumeration by returning the same success message
    if (!user) {
      return res.status(200).json({
        message: "If an account with this email exists, a reset link has been sent.",
      });
    }

    const rawResetToken = crypto.randomBytes(32).toString("hex");
    const hashedResetToken = crypto
      .createHash("sha256")
      .update(rawResetToken)
      .digest("hex");

    user.resetToken = hashedResetToken;
    user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await sendPasswordResetMail({
      to: email,
      fullname: user.fullname,
      token: rawResetToken,
    });

    return res.status(200).json({
      message: "If an account with this email exists, a reset link has been sent.",
    });
  } catch (err) {
    console.error("Reset Password Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: "Please provide all details." });
  }

  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(String(token))
      .digest("hex");

    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset link." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    clearAuthCookies(res);
    return res
      .status(200)
      .json({ message: "Password has been reset successfully" });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ error: "Internal Server error" });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id email fullname role"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(200).json({
      user: {
        id: user._id,
        email: user.email,
        name: user.fullname,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Get Current User Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  loginUser,
  refreshTokenUser,
  logoutUser,
  getCurrentUser,
  signupUser,
  requestPasswordReset,
  resetPassword,
};
