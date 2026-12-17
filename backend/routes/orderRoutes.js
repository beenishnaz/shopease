
const express = require("express");

const {
    createOrder,
    getOrders,
    getOrder,
    updateOrder,
    updateOrderStatus,
    deleteOrder
} = require("../controllers/orderController");

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrder);
router.put("/:id", updateOrder);
router.patch("/:id/status", updateOrderStatus);
router.delete("/:id", deleteOrder);

module.exports = router;
