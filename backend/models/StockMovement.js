
const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        type: {
            type: String,
            enum: ["Stock In"],
            default: "Stock In"
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        previousQuantity: {
            type: Number,
            required: true
        },
        newQuantity: {
            type: Number,
            required: true
        },
        supplierName: {
            type: String,
            required: true,
            trim: true
        },
        purchasePrice: {
            type: Number,
            required: true,
            min: 0
        },
        reference: {
            type: String,
            default: ""
        },
        notes: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("StockMovement", stockMovementSchema);
