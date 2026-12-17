
const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access only"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        res.status(500).json({
            message: "Admin verification failed"
        });
    }
};

module.exports = adminMiddleware;
