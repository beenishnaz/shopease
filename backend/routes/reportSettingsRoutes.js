
const express = require("express");
const router = express.Router();

const {
    getReportSettings,
    updateReportSettings
} = require("../controllers/reportSettingsController");

router.get("/", getReportSettings);
router.put("/", updateReportSettings);

module.exports = router;
