
const Employee = require("../models/Employee");

const getMyProfile = async (req, res) => {
    try {
        // Logged-in employee ke User ID se Employee record find hoga
        const employee = await Employee.findOne({
            userId: req.userId
        }).select(
            "name email phone department designation salary joiningDate status"
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Employee profile fetched successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch employee profile",
            error: error.message
        });
    }
};

module.exports = { getMyProfile };
