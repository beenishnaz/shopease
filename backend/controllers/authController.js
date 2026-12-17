
const User = require("../models/User");
const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// JWT Token Generate
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in environment variables");
    }

    return jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// CUSTOMER SIGNUP
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: "customer"
        });

        res.status(201).json({
            success: true,
            message: "Signup successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.log("Signup Error:", error.message);

        res.status(500).json({
            message: "Signup failed"
        });
    }
};

// CUSTOMER / GENERAL LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Login Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};

// EMPLOYEE LOGIN
const employeeLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail,
            role: "employee"
        });

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid employee email or password"
            });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({
                message: "Invalid employee email or password"
            });
        }

        const employee = await Employee.findOne({
            userId: user._id,
            status: "Active"
        });

        if (!employee) {
            return res.status(403).json({
                message: "Employee record not found or account is inactive"
            });
        }

        const token = generateToken(user);

        res.status(200).json({
            success: true,
            message: "Employee login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Employee Login Error:", error.message);

        res.status(500).json({
            message: "Employee login failed"
        });
    }
};

// GOOGLE LOGIN
const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                message: "Google credential is required"
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload.email_verified) {
            return res.status(400).json({
                message: "Google email is not verified"
            });
        }

        const { name, email, sub } = payload;
        const cleanEmail = email.trim().toLowerCase();

        let user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            user = await User.create({
                name,
                email: cleanEmail,
                googleId: sub,
                role: "customer"
            });
        }

        if (user.role !== "customer") {
            return res.status(403).json({
                message: "This account cannot login as a customer"
            });
        }

        const token = generateToken(user);

        res.status(200).json({
            success: true,
            message: "Google login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Google Login Error:", error.message);

        res.status(500).json({
            message: "Google Login Failed"
        });
    }
};

module.exports = {
    signup,
    login,
    employeeLogin,
    googleLogin
};
