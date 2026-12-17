
const mongoose = require("mongoose");

const reportSettingsSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            default: "reports",
            unique: true
        },

        defaultDateRange: {
            type: String,
            enum: ["last7days", "last30days", "thisMonth", "thisYear"],
            default: "last7days"
        },

        defaultView: {
            type: String,
            enum: ["overview", "sales", "inventory", "employees", "finance", "suppliers"],
            default: "overview"
        },

        showOverview: { type: Boolean, default: true },
        showKpiCards: { type: Boolean, default: true },
        showSales: { type: Boolean, default: true },
        showInventory: { type: Boolean, default: true },
        showEmployees: { type: Boolean, default: true },
        showFinance: { type: Boolean, default: true },
        showSuppliers: { type: Boolean, default: true },

        autoRefresh: {
            type: String,
            enum: ["off", "5", "10", "30"],
            default: "off"
        },

        currency: {
            type: String,
            enum: ["PKR", "USD"],
            default: "PKR"
        },

        rowsPerPage: {
            type: Number,
            enum: [10, 25, 50],
            default: 10
        },

        tableDensity: {
            type: String,
            enum: ["comfortable", "compact"],
            default: "comfortable"
        },

        exportFormat: {
            type: String,
            enum: ["pdf", "csv"],
            default: "pdf"
        },

        pdfOrientation: {
            type: String,
            enum: ["landscape", "portrait"],
            default: "landscape"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("ReportSettings", reportSettingsSchema);
