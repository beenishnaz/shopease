
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

// Generate automatic SKU
const generateSKU = async () => {
    const existingProducts = await Product.find(
        { sku: /^SHOPEASE-\d+$/ },
        { sku: 1 }
    );

    let maxNumber = 0;

    existingProducts.forEach((product) => {
        const number = Number(product.sku.split("-")[1]);
        if (number > maxNumber) maxNumber = number;
    });

    let nextNumber = maxNumber + 1;
    let sku = `SHOPEASE-${String(nextNumber).padStart(3, "0")}`;

    while (await Product.exists({ sku })) {
        nextNumber++;
        sku = `SHOPEASE-${String(nextNumber).padStart(3, "0")}`;
    }

    return sku;
};

// Add new product
const addProduct = async (req, res) => {
    try {
        const sku = await generateSKU();

        const product = await Product.create({
            ...req.body,
            sku
        });

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get single product
const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update product
const updateProduct = async (req, res) => {
    try {
        const { sku, ...updateData } = req.body;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get low stock products
const getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({
            $expr: {
                $lte: ["$quantity", "$lowStockLimit"]
            }
        });

        res.status(200).json({
            success: true,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add stock to existing product
const stockInProduct = async (req, res) => {
    try {
        const { quantity, supplierName, purchasePrice, reference, notes } = req.body;

        const receivedQuantity = Number(quantity);
        const cost = Number(purchasePrice);

        if (!Number.isInteger(receivedQuantity) || receivedQuantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive whole number"
            });
        }

        if (!supplierName || !supplierName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Supplier name is required"
            });
        }

        if (!Number.isFinite(cost) || cost < 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid purchase price"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const previousQuantity = product.quantity;
        const newQuantity = previousQuantity + receivedQuantity;

        product.quantity = newQuantity;
        await product.save();

        const movement = await StockMovement.create({
            product: product._id,
            quantity: receivedQuantity,
            previousQuantity,
            newQuantity,
            supplierName: supplierName.trim(),
            purchasePrice: cost,
            reference,
            notes
        });

        res.status(200).json({
            success: true,
            message: "Stock received successfully",
            product,
            movement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get stock history for a product
const getStockHistory = async (req, res) => {
    try {
        const history = await StockMovement.find({
            product: req.params.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            history
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
    stockInProduct,
    getStockHistory
};
