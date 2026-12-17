
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const employeeMiddleware = require("../middleware/employeeMiddleware");

const {
    applyLeave,
    getMyLeaves
} = require("../controllers/leaveController");

router.use(authMiddleware, employeeMiddleware);

router.post("/apply", applyLeave);
router.get("/my", getMyLeaves);

module.exports = router;
