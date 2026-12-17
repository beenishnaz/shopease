
const User = require("../models/User");
const Employee = require("../models/Employee");

const employeeMiddleware = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || user.role !== "employee") {
            return res.status(403).json({
                message: "Employee access only"
            });
        }

        const employee = await Employee.findOne({
            userId: user._id,
            status: "Active"
        });

        if (!employee) {
            return res.status(403).json({
                message: "Active employee record not found"
            });
        }

        req.user = user;
        req.employee = employee;

        next();

    } catch (error) {
        res.status(500).json({
            message: "Employee verification failed"
        });
    }
};

module.exports = employeeMiddleware;
