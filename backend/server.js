
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const supplierRoutes =require ("./routes/supplierRoutes");
const financeRoutes = require("./routes/financeRoutes");
const reportRoutes = require("./routes/reportRoutes");
const reportSettingsRoutes = require("./routes/reportSettingsRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const adminRoutes = require("./routes/adminRoutes");
const employeeProfileRoutes = require("./routes/employeeProfileRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));



app.use(express.json());
// Product APIs
app.use("/api/products", productRoutes);

// Dashboard APIs
app.use("/api/dashboard", dashboardRoutes);

// Employee APIs
app.use("/api/employees", employeeRoutes);


// Auth Routes
app.use("/api/auth", authRoutes);

//order routes
app.use("/api/orders", orderRoutes);

//Supplier Routes
app.use("/api/suppliers", supplierRoutes);

//finance route
app.use("/api/finance", financeRoutes);

// Reports Routes
app.use("/api/reports", reportRoutes);

//setting routes 
app.use("/api/report-settings", reportSettingsRoutes);

//attendance routes
app.use("/api/attendance", attendanceRoutes);

//leave routes
app.use("/api/leaves", leaveRoutes);

//admin routes
app.use("/api/admin", adminRoutes);

//employprofileroutes
app.use("/api/employee-profile", employeeProfileRoutes);

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server failed to start:", error.message);
    }
};

startServer();
