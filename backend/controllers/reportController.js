
const Order = require("../models/Order");
const Product = require("../models/Product");
const Employee = require("../models/Employee");
const FinanceTransaction = require("../models/FinanceTransaction");
const Supplier = require("../models/Supplier");
const StockMovement = require("../models/StockMovement");

// Date filter helper
const getDateFilter = (from, to, field = "createdAt") => {
    const filter = {};

    if (from || to) {
        filter[field] = {};

        if (from) {
            const startDate = new Date(`${from}T00:00:00.000Z`);

            if (Number.isNaN(startDate.getTime())) {
                throw new Error("Invalid from date");
            }

            filter[field].$gte = startDate;
        }

        if (to) {
            const endDate = new Date(`${to}T23:59:59.999Z`);

            if (Number.isNaN(endDate.getTime())) {
                throw new Error("Invalid to date");
            }

            filter[field].$lte = endDate;
        }
    }

    return filter;
};

// Main Reports API
exports.getReports = async (req, res) => {
    try {
        const { from, to } = req.query;

        if (from && to && new Date(from) > new Date(to)) {
            return res.status(400).json({
                success: false,
                message: "From date cannot be after To date"
            });
        }

        const orderDateFilter = getDateFilter(from, to, "createdAt");
        const financeDateFilter = getDateFilter(from, to, "date");
        const employeeDateFilter = getDateFilter(from, to, "joiningDate");
        const supplierDateFilter = getDateFilter(from, to, "createdAt");
        const stockDateFilter = getDateFilter(from, to, "createdAt");

        // All reports ka data parallel mein fetch hoga
        const [
            orders,
            products,
            employees,
            financeTransactions,
            suppliers,
            stockMovements
        ] = await Promise.all([
            Order.find(orderDateFilter).sort({ createdAt: -1 }).lean(),
            Product.find().sort({ name: 1 }).lean(),
            Employee.find(employeeDateFilter).sort({ createdAt: -1 }).lean(),
            FinanceTransaction.find(financeDateFilter).sort({ date: -1 }).lean(),
            Supplier.find(supplierDateFilter).sort({ createdAt: -1 }).lean(),
            StockMovement.find(stockDateFilter)
                .populate("product", "name sku")
                .sort({ createdAt: -1 })
                .lean()
        ]);

        // SALES REPORT
        const validOrders = orders.filter(
            order => order.orderStatus !== "Cancelled"
        );

        const totalSales = validOrders.reduce(
            (sum, order) => sum + Number(order.totalAmount || 0),
            0
        );

        const paidOrders = validOrders.filter(
            order => order.paymentStatus === "Paid"
        );

        const unpaidOrders = validOrders.filter(
            order => order.paymentStatus === "Unpaid"
        );

        const partialOrders = validOrders.filter(
            order => order.paymentStatus === "Partial"
        );

        const paidAmount = paidOrders.reduce(
            (sum, order) => sum + Number(order.totalAmount || 0),
            0
        );

        const topProductMap = {};

        validOrders.forEach(order => {
            (order.items || []).forEach(item => {
                const key = item.sku || item.productName;

                if (!topProductMap[key]) {
                    topProductMap[key] = {
                        name: item.productName || "Unknown Product",
                        sku: item.sku || "-",
                        quantitySold: 0,
                        revenue: 0
                    };
                }

                topProductMap[key].quantitySold += Number(item.quantity || 0);
                topProductMap[key].revenue += Number(item.subtotal || 0);
            });
        });

        const topProducts = Object.values(topProductMap)
            .sort((a, b) => b.quantitySold - a.quantitySold)
            .slice(0, 5);

        const orderStatusCounts = {
            Pending: orders.filter(o => o.orderStatus === "Pending").length,
            Processing: orders.filter(o => o.orderStatus === "Processing").length,
            Shipped: orders.filter(o => o.orderStatus === "Shipped").length,
            Delivered: orders.filter(o => o.orderStatus === "Delivered").length,
            Cancelled: orders.filter(o => o.orderStatus === "Cancelled").length
        };

        // INVENTORY REPORT
        const totalProducts = products.length;

        const totalStockUnits = products.reduce(
            (sum, product) => sum + Number(product.quantity || 0),
            0
        );

        const lowStockProducts = products.filter(
            product => Number(product.quantity || 0) <= Number(product.lowStockLimit || 0)
        );

        const outOfStockProducts = products.filter(
            product => Number(product.quantity || 0) === 0
        );

        const inventoryValue = products.reduce(
            (sum, product) =>
                sum + Number(product.quantity || 0) * Number(product.price || 0),
            0
        );

        // EMPLOYEE REPORT
        const activeEmployees = employees.filter(
            employee => employee.status === "Active"
        );

        const inactiveEmployees = employees.filter(
            employee => employee.status === "Inactive"
        );

        const totalMonthlySalary = activeEmployees.reduce(
            (sum, employee) => sum + Number(employee.salary || 0),
            0
        );

        const departmentMap = {};

        employees.forEach(employee => {
            const department = employee.department || "Other";

            departmentMap[department] =
                (departmentMap[department] || 0) + 1;
        });

        const departments = Object.entries(departmentMap).map(
            ([name, count]) => ({ name, count })
        );

        // FINANCE REPORT
        const totalIncome = financeTransactions
            .filter(item => item.type === "Income")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const totalExpenses = financeTransactions
            .filter(item => item.type === "Expense")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const netBalance = totalIncome - totalExpenses;

        const incomeTransactions = financeTransactions.filter(
            item => item.type === "Income"
        );

        const expenseTransactions = financeTransactions.filter(
            item => item.type === "Expense"
        );

        // SUPPLIER REPORT
        const activeSuppliers = suppliers.filter(
            supplier => supplier.status === "Active"
        );

        const inactiveSuppliers = suppliers.filter(
            supplier => supplier.status === "Inactive"
        );

        const supplierStockMap = {};

        stockMovements.forEach(movement => {
            const name = movement.supplierName || "Unknown Supplier";

            if (!supplierStockMap[name]) {
                supplierStockMap[name] = {
                    supplierName: name,
                    stockEntries: 0,
                    totalQuantity: 0,
                    totalPurchaseValue: 0
                };
            }

            supplierStockMap[name].stockEntries += 1;
            supplierStockMap[name].totalQuantity += Number(movement.quantity || 0);

            supplierStockMap[name].totalPurchaseValue +=
                Number(movement.quantity || 0) *
                Number(movement.purchasePrice || 0);
        });

        const supplierStockSummary = Object.values(supplierStockMap)
            .sort((a, b) => b.totalPurchaseValue - a.totalPurchaseValue);

        return res.status(200).json({
            success: true,
            message: "Reports generated successfully",

            sales: {
                totalOrders: orders.length,
                validOrders: validOrders.length,
                cancelledOrders: orderStatusCounts.Cancelled,
                totalSales,
                paidAmount,
                unpaidOrders: unpaidOrders.length,
                partialOrders: partialOrders.length,
                orderStatusCounts,
                topProducts,
                recentOrders: orders.slice(0, 10)
            },

            inventory: {
                totalProducts,
                totalStockUnits,
                inventoryValue,
                lowStockCount: lowStockProducts.length,
                outOfStockCount: outOfStockProducts.length,
                lowStockProducts: lowStockProducts.slice(0, 10),
                products: products.slice(0, 20),
                stockMovements: stockMovements.slice(0, 10)
            },

            employees: {
                totalEmployees: employees.length,
                activeEmployees: activeEmployees.length,
                inactiveEmployees: inactiveEmployees.length,
                totalMonthlySalary,
                departments,
                employeeList: employees.slice(0, 20)
            },

            finance: {
                totalIncome,
                totalExpenses,
                netBalance,
                incomeCount: incomeTransactions.length,
                expenseCount: expenseTransactions.length,
                transactions: financeTransactions.slice(0, 20)
            },

            suppliers: {
                totalSuppliers: suppliers.length,
                activeSuppliers: activeSuppliers.length,
                inactiveSuppliers: inactiveSuppliers.length,
                supplierStockSummary,
                supplierList: suppliers.slice(0, 20)
            }
        });

    } catch (error) {
        console.error("Reports Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to generate reports"
        });
    }
};
