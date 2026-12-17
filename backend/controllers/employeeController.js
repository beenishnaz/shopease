
const Employee = require("../models/Employee");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ADD EMPLOYEE + CREATE LOGIN ACCOUNT
const addEmployee = async (req, res) => {
    let createdUser = null;

    try {
        const {
            name,
            email,
            password,
            phone,
            department,
            designation,
            salary,
            joiningDate,
            status
        } = req.body;

        if (
            !name || !email || !password || !phone ||
            !department || !designation || !salary || !joiningDate
        ) {
            return res.status(400).json({
                message: "Please provide all required employee details and password"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Employee password must be at least 8 characters"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "This email already has an account"
            });
        }

        const existingEmployee = await Employee.findOne({
            email: cleanEmail
        });

        if (existingEmployee) {
            return res.status(400).json({
                message: "Employee with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Employee login account create
        createdUser = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: "employee"
        });

        // Employee record create
        const employee = await Employee.create({
            userId: createdUser._id,
            name: name.trim(),
            email: cleanEmail,
            phone,
            department,
            designation,
            salary: Number(salary),
            joiningDate,
            status: status || "Active"
        });

        res.status(201).json({
            success: true,
            message: "Employee and login account created successfully",
            employee: {
                ...employee.toObject(),
                password: undefined
            },
            loginCredentials: {
                email: cleanEmail,
                message: "Give the employee the email and password entered during creation"
            }
        });

    } catch (error) {
        // Agar employee record create na ho to orphan User account delete karo
        if (createdUser) {
            await User.findByIdAndDelete(createdUser._id);
        }

        console.log("Add Employee Error:", error.message);

        res.status(500).json({
            message: error.code === 11000
                ? "Email already exists"
                : error.message
        });
    }
};

// GET ALL EMPLOYEES
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find()
            .select("-__v")
            .sort({ createdAt: -1 });

        res.status(200).json(employees);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET SINGLE EMPLOYEE
const getEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json(employee);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "phone",
            "department",
            "designation",
            "salary",
            "joiningDate",
            "status"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE EMPLOYEE + LOGIN ACCOUNT
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        if (employee.userId) {
            await User.findByIdAndDelete(employee.userId);
        } else {
            await User.findOneAndDelete({
                email: employee.email,
                role: "employee"
            });
        }

        res.status(200).json({
            message: "Employee and login account deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee
};
