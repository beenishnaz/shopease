
const express = require("express");

const {
    addEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Sirf logged-in Admin employee management kar sakta hai
router.use(authMiddleware, adminMiddleware);

router.post("/", addEmployee);

router.get("/", getEmployees);

router.get("/:id", getEmployee);

router.put("/:id", updateEmployee);

router.delete("/:id", deleteEmployee);

module.exports = router;
