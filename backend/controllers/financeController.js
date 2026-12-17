
const FinanceTransaction = require("../models/FinanceTransaction");

// Add income or expense
exports.createTransaction = async (req, res) => {
    try {
        const {
            type,
            category,
            description,
            amount,
            paymentMethod,
            reference,
            date
        } = req.body;

        if (!type || !category || !description || !amount || !date) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        if (!["Income", "Expense"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction type."
            });
        }

        if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero."
            });
        }

        const transaction = await FinanceTransaction.create({
            type,
            category,
            description,
            amount: Number(amount),
            paymentMethod: paymentMethod || "Cash",
            reference: reference || "",
            date
        });

        res.status(201).json({
            success: true,
            message: "Transaction added successfully.",
            transaction
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all transactions
exports.getTransactions = async (req, res) => {
    try {
        const { type, search, from, to } = req.query;

        const filter = {};

        if (type && ["Income", "Expense"].includes(type)) {
            filter.type = type;
        }

        if (search) {
            filter.$or = [
                { category: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { reference: { $regex: search, $options: "i" } }
            ];
        }

        if (from || to) {
            filter.date = {};

            if (from) {
                filter.date.$gte = new Date(from);
            }

            if (to) {
                const endDate = new Date(to);
                endDate.setHours(23, 59, 59, 999);
                filter.date.$lte = endDate;
            }
        }

        const transactions = await FinanceTransaction.find(filter)
            .sort({ date: -1, createdAt: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Finance summary
exports.getFinanceSummary = async (req, res) => {
    try {
        const result = await FinanceTransaction.aggregate([
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amount" },
                    count: { $sum: 1 }
                }
            }
        ]);

        const incomeData = result.find(item => item._id === "Income");
        const expenseData = result.find(item => item._id === "Expense");

        const totalIncome = incomeData?.total || 0;
        const totalExpenses = expenseData?.total || 0;

        res.status(200).json({
            success: true,
            summary: {
                totalIncome,
                totalExpenses,
                netBalance: totalIncome - totalExpenses,
                incomeCount: incomeData?.count || 0,
                expenseCount: expenseData?.count || 0,
                totalTransactions:
                    (incomeData?.count || 0) +
                    (expenseData?.count || 0)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get one transaction
exports.getTransaction = async (req, res) => {
    try {
        const transaction = await FinanceTransaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });
        }

        res.status(200).json({
            success: true,
            transaction
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update transaction
exports.updateTransaction = async (req, res) => {
    try {
        const allowedFields = [
            "type",
            "category",
            "description",
            "amount",
            "paymentMethod",
            "reference",
            "date"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (updates.type && !["Income", "Expense"].includes(updates.type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction type."
            });
        }

        if (
            updates.amount !== undefined &&
            (!Number.isFinite(Number(updates.amount)) ||
                Number(updates.amount) <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero."
            });
        }

        if (updates.amount !== undefined) {
            updates.amount = Number(updates.amount);
        }

        const transaction = await FinanceTransaction.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction updated successfully.",
            transaction
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete transaction
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await FinanceTransaction.findByIdAndDelete(
            req.params.id
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
