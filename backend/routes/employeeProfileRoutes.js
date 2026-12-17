
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const employeeMiddleware = require("../middleware/employeeMiddleware");

const {
    getMyProfile
} = require("../controllers/employeeProfileController");

const {
    changeEmployeePassword
} = require("../controllers/employeePasswordController");

// All routes require a valid employee login
router.use(authMiddleware, employeeMiddleware);

// Get logged-in employee profile
router.get("/my", getMyProfile);

// Change logged-in employee password
router.put("/change-password", changeEmployeePassword);

module.exports = router;
