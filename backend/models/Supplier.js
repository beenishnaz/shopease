
const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
    {
        supplierCode: {
            type: String,
            unique: true
        },

        companyName: {
            type: String,
            required: true,
            trim: true
        },

        contactPerson: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            default: "",
            trim: true,
            lowercase: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        taxId: {
            type: String,
            default: ""
        },

        notes: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    { timestamps: true }
);

supplierSchema.pre("validate", async function () {
    if (!this.supplierCode) {
        const lastSupplier = await mongoose
            .model("Supplier")
            .findOne({ supplierCode: /^SUP-\d+$/ })
            .sort({ createdAt: -1 });

        let nextNumber = 1;

        if (lastSupplier && lastSupplier.supplierCode) {
            const lastNumber = parseInt(
                lastSupplier.supplierCode.split("-")[1],
                10
            );

            nextNumber = lastNumber + 1;
        }

        this.supplierCode = `SUP-${String(nextNumber).padStart(3, "0")}`;
    }
});

module.exports = mongoose.model("Supplier", supplierSchema);
