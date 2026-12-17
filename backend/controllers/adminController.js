
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Check whether an admin account already exists
const adminStatus = async (req, res) => {
    try {
        const adminExists = await User.exists({ role: "admin" });

        res.status(200).json({
            success: true,
            adminExists: Boolean(adminExists)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to check admin status"
        });
    }
};

// First admin signup only
const adminSignup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const adminExists = await User.exists({ role: "admin" });

        if (adminExists) {
            return res.status(403).json({
                success: false,
                message: "Admin signup is already closed"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered. Use another email."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "admin"
        });

        res.status(201).json({
            success: true,
            message: "Admin account created successfully. Please login."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const admin = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "admin"
        });

        if (!admin || !admin.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: admin._id.toString(),
                role: "admin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            success: true,
            message: "Admin login successful",
            token,
            user: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    adminStatus,
    adminSignup,
    adminLogin
};
