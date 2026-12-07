
const jwt = require("jsonwebtoken");

// User authentication middleware
const authMiddleware = (req, res, next) => {
    try {

        // Request header se token lena
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Access denied"
            });
        }

        // Token verify karna
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // User ID request mein store karna
        req.userId = decoded.userId;

        // Next middleware ya controller par jana
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;
