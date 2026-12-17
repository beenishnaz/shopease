
const Attendance = require("../models/Attendance");

const getPakistanDateKey = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Karachi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
};

exports.checkIn = async (req, res) => {
    try {
        const dateKey = getPakistanDateKey();

        let attendance = await Attendance.findOne({
            employee: req.employee._id,
            dateKey
        });

        if (attendance && attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "You have already checked in today"
            });
        }

        if (!attendance) {
            attendance = new Attendance({
                employee: req.employee._id,
                dateKey,
                checkIn: new Date(),
                status: "Present"
            });
        } else {
            attendance.checkIn = new Date();
            attendance.status = "Present";
        }

        await attendance.save();

        res.status(200).json({
            success: true,
            message: "Check-in successful",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.checkOut = async (req, res) => {
    try {
        const dateKey = getPakistanDateKey();

        const attendance = await Attendance.findOne({
            employee: req.employee._id,
            dateKey
        });

        if (!attendance || !attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "Please check in first"
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: "You have already checked out"
            });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.status(200).json({
            success: true,
            message: "Check-out successful",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.getMyAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({
            employee: req.employee._id
        }).sort({ dateKey: -1 });

        res.status(200).json({
            success: true,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.getTodayAttendance = async (req, res) => {
    try {
        const dateKey = getPakistanDateKey();

        const attendance = await Attendance.findOne({
            employee: req.employee._id,
            dateKey
        });

        res.status(200).json({
            success: true,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
