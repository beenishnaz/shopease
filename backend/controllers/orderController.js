
const Order = require("../models/Order");
const Product = require("../models/Product");

// Generate unique order number
const generateOrderNumber = () => {
    return `ORD-${Date.now()}`;
};

// CREATE ORDER
const createOrder = async (req, res) => {
    const deductedProducts = [];

    try {
        const {
            customer,
            items,
            discount = 0,
            paymentMethod,
            paymentStatus,
            notes
        } = req.body;

        if (
            !customer?.name ||
            !customer?.phone ||
            !customer?.address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer details and at least one product are required."
            });
        }

        if (Number(discount) < 0 || !Number.isFinite(Number(discount))) {
            return res.status(400).json({
                success: false,
                message: "Invalid discount."
            });
        }

        // Combine duplicate product entries
        const quantities = new Map();

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!item.productId || !Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Please select valid products and quantities."
                });
            }

            quantities.set(
                String(item.productId),
                (quantities.get(String(item.productId)) || 0) + quantity
            );
        }

        const orderItems = [];
        let subtotal = 0;

        for (const [productId, quantity] of quantities) {
            const product = await Product.findById(productId);

            if (!product) {
                throw new Error("A selected product was not found.");
            }

            if (product.status !== "Active") {
                throw new Error(`${product.name} is inactive.`);
            }

            if (product.quantity < quantity) {
                throw new Error(
                    `Insufficient stock for ${product.name}. Available: ${product.quantity}`
                );
            }

            // Reduce stock only when enough quantity is available
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: productId,
                    quantity: { $gte: quantity },
                    status: "Active"
                },
                {
                    $inc: { quantity: -quantity }
                },
                { new: true }
            );

            if (!updatedProduct) {
                throw new Error(`Stock could not be reserved for ${product.name}. Please try again.`);
            }

            deductedProducts.push({
                productId,
                quantity
            });

            const price = Number(product.price);
            const itemSubtotal = price * quantity;

            orderItems.push({
                product: product._id,
                productName: product.name,
                sku: product.sku,
                quantity,
                price,
                subtotal: itemSubtotal
            });

            subtotal += itemSubtotal;
        }

        const finalDiscount = Number(discount);

        if (finalDiscount > subtotal) {
            throw new Error("Discount cannot be greater than subtotal.");
        }

        const order = await Order.create({
            orderNumber: generateOrderNumber(),
            customer,
            items: orderItems,
            subtotal,
            discount: finalDiscount,
            totalAmount: subtotal - finalDiscount,
            paymentMethod,
            paymentStatus,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order
        });

    } catch (error) {
        // Restore stock if order creation fails
        for (const item of deductedProducts) {
            await Product.updateOne(
                { _id: item.productId },
                { $inc: { quantity: item.quantity } }
            );
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL ORDERS
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE ORDER
const getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE ORDER DETAILS
const updateOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (order.orderStatus === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled orders cannot be edited."
            });
        }

        const { customer, discount, paymentMethod, paymentStatus, notes } = req.body;

        if (customer) {
            order.customer = {
                ...order.customer.toObject(),
                ...customer
            };
        }

        if (discount !== undefined) {
            const newDiscount = Number(discount);

            if (
                !Number.isFinite(newDiscount) ||
                newDiscount < 0 ||
                newDiscount > order.subtotal
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid discount."
                });
            }

            order.discount = newDiscount;
            order.totalAmount = order.subtotal - newDiscount;
        }

        if (paymentMethod) order.paymentMethod = paymentMethod;
        if (paymentStatus) order.paymentStatus = paymentStatus;
        if (notes !== undefined) order.notes = notes;

        await order.save();

        res.status(200).json({
            success: true,
            message: "Order updated successfully.",
            order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (order.orderStatus === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "A cancelled order cannot be reopened."
            });
        }

        // Restore stock once when order is cancelled
        if (orderStatus === "Cancelled") {
            for (const item of order.items) {
                await Product.updateOne(
                    { _id: item.product },
                    { $inc: { quantity: item.quantity } }
                );
            }
        }

        order.orderStatus = orderStatus;
        await order.save();

        res.status(200).json({
            success: true,
            message: "Order status updated.",
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE ORDER
const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        // Restore stock if order was not already cancelled
        if (order.orderStatus !== "Cancelled") {
            for (const item of order.items) {
                await Product.updateOne(
                    { _id: item.product },
                    { $inc: { quantity: item.quantity } }
                );
            }
        }

        await Order.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Order deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrder,
    updateOrder,
    updateOrderStatus,
    deleteOrder
};
