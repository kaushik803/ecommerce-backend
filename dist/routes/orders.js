"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.orderRoutes = express_1.default.Router();
exports.orderRoutes.use(auth_1.authenticateToken);
exports.orderRoutes.get('/', (req, res) => {
    const userOrders = store_1.orders.filter(o => o.userId === req.user.id);
    const response = {
        success: true,
        data: userOrders
    };
    res.json(response);
});
exports.orderRoutes.post('/', (req, res) => {
    const { shippingAddress } = req.body;
    const cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, error: 'Cart is empty' });
    }
    const order = {
        id: (0, uuid_1.v4)(),
        userId: req.user.id,
        items: [...cart.items],
        total: cart.total,
        status: 'pending',
        shippingAddress,
        createdAt: new Date()
    };
    store_1.orders.push(order);
    // Clear cart
    cart.items = [];
    cart.total = 0;
    cart.updatedAt = new Date();
    const response = {
        success: true,
        data: order
    };
    res.status(201).json(response);
});
exports.orderRoutes.get('/:id', (req, res) => {
    const order = store_1.orders.find(o => o.id === req.params.id && o.userId === req.user.id);
    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }
    const response = {
        success: true,
        data: order
    };
    res.json(response);
});
