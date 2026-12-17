
const mongoose = require("mongoose");

// Product database structure
const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    sku: {
        type: String,
        required: true,
        unique: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ""
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 0
    },

    lowStockLimit: {
        type: Number,
        default: 5,
        min: 0
    },

    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }

}, { timestamps: true });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
