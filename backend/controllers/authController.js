
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// SIGNUP
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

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

        const newUser = new User({
            name,
            email: cleanEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Signup successful"
        });

    } catch (error) {
        console.log("Signup Error:", error.message);

        res.status(500).json({
            message: "Signup failed"
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        console.log("Login Request Received");

        const { email, password } = req.body;

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            console.log("User Not Found");

            return res.status(404).json({
                message: "User not found"
            });
        }

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            console.log("Password Does Not Match");

            return res.status(401).json({
                message: "Invalid password"
            });
        }

        console.log("Login Successful");

        res.status(200).json({
            message: "Login successful"
        });

    } catch (error) {
        console.log("Login Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = { signup, login };
