
const mongoose = require("mongoose");

const financeTransactionSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["Income", "Expense"],
            required: true
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0.01
        },
        paymentMethod: {
            type: String,
            enum: ["Cash", "Bank Transfer", "Card", "Online"],
            default: "Cash"
        },
        reference: {
            type: String,
            trim: true,
            default: ""
        },
        date: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "FinanceTransaction",
    financeTransactionSchema
);
