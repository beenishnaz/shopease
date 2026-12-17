
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const changeEmployeePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        const employeeUser = await User.findOne({
            _id: req.userId,
            role: "employee"
        });

        if (!employeeUser || !employeeUser.password) {
            return res.status(404).json({
                success: false,
                message: "Employee account not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            employeeUser.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        employeeUser.password = await bcrypt.hash(newPassword, 10);
        await employeeUser.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to change password",
            error: error.message
        });
    }
};

module.exports = { changeEmployeePassword };
