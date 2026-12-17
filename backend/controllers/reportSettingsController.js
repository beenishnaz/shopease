
const ReportSettings = require("../models/ReportSettings");

const DEFAULT_SETTINGS = {
    key: "reports",
    defaultDateRange: "last7days",
    defaultView: "overview",

    showOverview: true,
    showKpiCards: true,
    showSales: true,
    showInventory: true,
    showEmployees: true,
    showFinance: true,
    showSuppliers: true,

    autoRefresh: "off",
    currency: "PKR",
    rowsPerPage: 10,
    tableDensity: "comfortable",
    exportFormat: "pdf",
    pdfOrientation: "landscape"
};

const getReportSettings = async (req, res) => {
    try {
        let settings = await ReportSettings.findOne({ key: "reports" });

        if (!settings) {
            settings = await ReportSettings.create(DEFAULT_SETTINGS);
        }

        res.status(200).json({
            success: true,
            message: "Report settings loaded successfully.",
            settings
        });
    } catch (error) {
        console.error("Get Report Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load report settings.",
            error: error.message
        });
    }
};

const updateReportSettings = async (req, res) => {
    try {
        const allowedFields = [
            "defaultDateRange",
            "defaultView",
            "showOverview",
            "showKpiCards",
            "showSales",
            "showInventory",
            "showEmployees",
            "showFinance",
            "showSuppliers",
            "autoRefresh",
            "currency",
            "rowsPerPage",
            "tableDensity",
            "exportFormat",
            "pdfOrientation"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid settings were provided."
            });
        }

        const validOptions = {
            defaultDateRange: ["last7days", "last30days", "thisMonth", "thisYear"],
            defaultView: ["overview", "sales", "inventory", "employees", "finance", "suppliers"],
            autoRefresh: ["off", "5", "10", "30"],
            currency: ["PKR", "USD"],
            rowsPerPage: [10, 25, 50],
            tableDensity: ["comfortable", "compact"],
            exportFormat: ["pdf", "csv"],
            pdfOrientation: ["landscape", "portrait"]
        };

        for (const [field, allowedValues] of Object.entries(validOptions)) {
            if (
                Object.prototype.hasOwnProperty.call(updates, field) &&
                !allowedValues.includes(updates[field])
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid value for ${field}.`
                });
            }
        }

        const booleanFields = [
            "showOverview",
            "showKpiCards",
            "showSales",
            "showInventory",
            "showEmployees",
            "showFinance",
            "showSuppliers"
        ];

        for (const field of booleanFields) {
            if (
                Object.prototype.hasOwnProperty.call(updates, field) &&
                typeof updates[field] !== "boolean"
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field} must be true or false.`
                });
            }
        }

        const settings = await ReportSettings.findOneAndUpdate(
            { key: "reports" },
            {
                $set: updates,
                $setOnInsert: { key: "reports" }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Report settings saved successfully.",
            settings
        });
    } catch (error) {
        console.error("Update Report Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save report settings.",
            error: error.message
        });
    }
};

module.exports = {
    getReportSettings,
    updateReportSettings
};
