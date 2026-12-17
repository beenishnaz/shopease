const Employee = require("../models/Employee");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Dashboard Summary
const getDashboardSummary = async (req, res) => {
    try {
        const currentYear = new Date().getFullYear();

        // 1. Total Employees
        const totalEmployees = await Employee.countDocuments();

        // 2. Total Products
        const totalProducts = await Product.countDocuments();

        // 3. Total Orders (cancelled orders excluded)
        const totalOrders = await Order.countDocuments({
            orderStatus: { $ne: "Cancelled" }
        });

        // 4. Total Revenue (cancelled orders excluded)
        const revenueResult = await Order.aggregate([
            {
                $match: {
                    orderStatus: { $ne: "Cancelled" }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$totalAmount" }
                }
            }
        ]);

        const totalRevenue = revenueResult.length
            ? revenueResult[0].total
            : 0;

        // 5. Monthly Sales for Current Year
        const monthlySalesResult = await Order.aggregate([
            {
                $match: {
                    orderStatus: { $ne: "Cancelled" },
                    createdAt: {
                        $gte: new Date(`${currentYear}-01-01T00:00:00.000Z`),
                        $lt: new Date(`${currentYear + 1}-01-01T00:00:00.000Z`)
                    }
                }
            },
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    totalSales: { $sum: "$totalAmount" },
                    totalOrders: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Always return all 12 months
        const monthlySales = Array.from({ length: 12 }, (_, index) => {
            const monthNumber = index + 1;

            const monthData = monthlySalesResult.find(
                (item) => item._id === monthNumber
            );

            return {
                month: monthNumber,
                totalSales: monthData ? monthData.totalSales : 0,
                totalOrders: monthData ? monthData.totalOrders : 0
            };
        });

        // 6. Recent Orders
        const recentOrders = await Order.find({
            orderStatus: { $ne: "Cancelled" }
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .select(
                "orderNumber customer.name totalAmount paymentStatus orderStatus createdAt"
            )
            .lean();

        // 7. Low Stock Products
        // Products with quantity 5 or less
        const lowStockProducts = await Product.find({
            quantity: { $lte: 5 }
        })
            .sort({ quantity: 1 })
            .limit(5)
            .select("name sku quantity")
            .lean();

        // Dashboard Response
        res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully",

            summary: {
                employees: {
                    total: totalEmployees
                },

                products: {
                    total: totalProducts
                },

                orders: {
                    total: totalOrders
                },

                revenue: {
                    total: totalRevenue
                },

                monthlySales,
                recentOrders,
                lowStockProducts
            }
        });

    } catch (error) {
        console.error("Dashboard Controller Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard data.",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardSummary
};