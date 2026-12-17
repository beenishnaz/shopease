
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true
    },
    dateKey: {
        type: String,
        required: true
    },
    checkIn: {
        type: Date,
        default: null
    },
    checkOut: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ["Present", "Absent", "On Leave"],
        default: "Present"
    }
}, { timestamps: true });

attendanceSchema.index(
    { employee: 1, dateKey: 1 },
    { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
