
const express = require("express");
const router = express.Router();

const {
    createTransaction,
    getTransactions,
    getFinanceSummary,
    getTransaction,
    updateTransaction,
    deleteTransaction
} = require("../controllers/financeController");

router.get("/summary", getFinanceSummary);
router.get("/", getTransactions);
router.post("/", createTransaction);
router.get("/:id", getTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

module.exports = router;
