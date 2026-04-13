const express = require("express");
const router = express.Router();

const auth = require("../controllers/authController");

router.post("/admin/login", auth.loginAdmin);
router.post("/chauffeur/login", auth.loginChauffeur);
router.post("/chauffeur/register", auth.registerChauffeur);
router.post("/client/request-otp", auth.requestOTP);
router.post("/client/verify-otp", auth.verifyOTP);

module.exports = router;