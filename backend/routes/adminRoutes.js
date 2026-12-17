
const express = require("express");
const router = express.Router();

const {
    adminStatus,
    adminSignup,
    adminLogin
} = require("../controllers/adminController");

router.get("/status", adminStatus);
router.post("/signup", adminSignup);
router.post("/login", adminLogin);

module.exports = router;
