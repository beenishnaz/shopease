
const Supplier = require("../models/Supplier");

// Add Supplier
const addSupplier = async (req, res) => {
    try {
        const {
            companyName,
            contactPerson,
            phone,
            email,
            address,
            city,
            category,
            taxId,
            notes,
            status
        } = req.body;

        if (
            !companyName ||
            !contactPerson ||
            !phone ||
            !address ||
            !city ||
            !category
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const supplier = await Supplier.create({
            companyName,
            contactPerson,
            phone,
            email,
            address,
            city,
            category,
            taxId,
            notes,
            status
        });

        res.status(201).json({
            success: true,
            message: "Supplier added successfully",
            supplier
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Suppliers
const getSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            suppliers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Supplier
const getSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            success: true,
            supplier
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Supplier


const updateSupplier = async (req, res) => {
    try {
        const allowedFields = [
            "companyName",
            "contactPerson",
            "phone",
            "email",
            "address",
            "city",
            "category",
            "taxId",
            "notes",
            "status"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        const supplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Supplier updated successfully",
            supplier
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Delete Supplier
const deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndDelete(
            req.params.id
        );

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Supplier deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addSupplier,
    getSuppliers,
    getSupplier,
    updateSupplier,
    deleteSupplier
};
