
const express = require("express");

const {
    addProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
    stockInProduct,
    getStockHistory
} = require("../controllers/productController");

const router = express.Router();

// Specific routes first
router.get("/low-stock", getLowStockProducts);

// Stock In and History
router.post("/:id/stock-in", stockInProduct);
router.get("/:id/stock-history", getStockHistory);

// Product CRUD
router.post("/", addProduct);
router.get("/", getProducts);
router.get("/:id", getProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;
