
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const employeeMiddleware = require("../middleware/employeeMiddleware");

const {
    checkIn,
    checkOut,
    getMyAttendance,
    getTodayAttendance
} = require("../controllers/attendanceController");

router.use(authMiddleware, employeeMiddleware);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);
router.get("/my", getMyAttendance);
router.get("/today", getTodayAttendance);

module.exports = router;
