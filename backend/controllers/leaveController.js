
const Leave = require("../models/Leave");

exports.applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select valid leave dates"
            });
        }

        const leave = await Leave.create({
            employee: req.employee._id,
            leaveType,
            startDate: start,
            endDate: end,
            reason
        });

        res.status(201).json({
            success: true,
            message: "Leave application submitted",
            leave
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.getMyLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find({
            employee: req.employee._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            leaves
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
