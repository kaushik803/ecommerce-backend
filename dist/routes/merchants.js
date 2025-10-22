"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.merchantRoutes = void 0;
const express_1 = __importDefault(require("express"));
const store_1 = require("../data/store");
exports.merchantRoutes = express_1.default.Router();
// Get all merchants
exports.merchantRoutes.get('/', (req, res) => {
    const response = {
        success: true,
        data: store_1.merchants
    };
    res.json(response);
});
// Get merchant by ID
exports.merchantRoutes.get('/:id', (req, res) => {
    const merchant = store_1.merchants.find(m => m.id === req.params.id);
    if (!merchant) {
        return res.status(404).json({ success: false, error: 'Merchant not found' });
    }
    const response = {
        success: true,
        data: merchant
    };
    res.json(response);
});
// Get products by merchant
exports.merchantRoutes.get('/:id/products', (req, res) => {
    const merchant = store_1.merchants.find(m => m.id === req.params.id);
    if (!merchant) {
        return res.status(404).json({ success: false, error: 'Merchant not found' });
    }
    const merchantProducts = store_1.products.filter(p => p.merchantId === req.params.id);
    const response = {
        success: true,
        data: merchantProducts
    };
    res.json(response);
});
