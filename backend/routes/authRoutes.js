
const express = require("express");

const {
    signup,
    login,
    employeeLogin,
    googleLogin
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/employee-login", employeeLogin);

router.post("/google", googleLogin);

module.exports = router;
