const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Turns a user's Mongo _id into a signed JWT token.
// The frontend stores this token and sends it back on every request
// to prove "I'm logged in as this user."
function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function register(req, res) {
  try {
    const { businessName, email, password, whatsappBusinessNumber } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    // never store plain-text passwords - bcrypt hashes it one-way
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      businessName,
      email,
      password: hashedPassword,
      whatsappBusinessNumber,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: { id: user._id, businessName: user.businessName, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    res.json({
      token: generateToken(user._id),
      user: { id: user._id, businessName: user.businessName, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { register, login };
