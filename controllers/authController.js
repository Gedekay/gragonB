
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const client = require("../config/twilio");

// ================= ADMIN LOGIN =================
exports.loginAdmin = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ where: { username, role: "admin" } });
  if (!user) return res.status(404).json({ message: "Admin not found" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Wrong password" });

  const token = jwt.sign({ id: user.id, role: user.role }, "SECRET_KEY");

  res.json({ token });
};

// ================= CHAUFFEUR REGISTER =================
exports.registerChauffeur = async (req, res) => {
  const { fullname, username, password, tel } = req.body;

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullname,
    username,
    password: hash,
    tel,
    role: "chauffeur"
  });

  res.json(user);
};

// ================= CHAUFFEUR LOGIN =================
exports.loginChauffeur = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ where: { username, role: "chauffeur" } });
  if (!user) return res.status(404).json({ message: "Not found" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Wrong password" });

  const token = jwt.sign({ id: user.id, role: user.role }, "SECRET_KEY");

  res.json({ token });
};




// ================= CLIENT OTP REQUEST =================
exports.requestOTP = async (req, res) => {
  const { phone } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  let user = await User.findOne({ where: { tel: phone } });

  if (!user) {
    user = await User.create({
      tel: phone,
      role: "client"
    });
  }

  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
  await user.save();

  try {
    await client.messages.create({
      body: `Votre code OTP est: ${otp}`,
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: `whatsapp:${phone}`
    });

    res.json({ message: "OTP envoyé via WhatsApp" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur envoi OTP" });
  }
};

// ================= VERIFY OTP =================
exports.verifyOTP = async (req, res) => {
  const { phone, otp } = req.body;

  const user = await User.findOne({ where: { tel: phone, role: "client" } });

  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.otp !== otp || user.otpExpires < new Date()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, "SECRET_KEY");

  user.otp = null;
  user.otpExpires = null;
  await user.save();

  res.json({ token });
};