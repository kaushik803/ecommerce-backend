"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.productRoutes = void 0;
const express_1 = __importDefault(require("express"));
const store_1 = require("../data/store");
exports.productRoutes = express_1.default.Router();
exports.productRoutes.get('/', (req, res) => {
    const { category, search } = req.query;
    let filteredProducts = [...store_1.products];
    if (category) {
        filteredProducts = filteredProducts.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
        const searchTerm = search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm));
    }
    const response = {
        success: true,
        data: filteredProducts
    };
    res.json(response);
});
exports.productRoutes.get('/:id', (req, res) => {
    const product = store_1.products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
    }
    const response = {
        success: true,
        data: product
    };
    res.json(response);
});
// Get merchant options for a specific product
exports.productRoutes.get('/:id/merchants', (req, res) => {
    const productId = req.params.id;
    const baseProduct = store_1.products.find(p => p.id === productId);
    if (!baseProduct) {
        return res.status(404).json({ success: false, error: 'Product not found' });
    }
    // Find similar products across all merchants
    const merchantOptions = store_1.merchants.map((merchant) => {
        const merchantProducts = store_1.products.filter(p => p.merchantId === merchant.id);
        // Find exact product match first
        let matchingProduct = merchantProducts.find(p => p.id === productId);
        // If not found, find product with same name
        if (!matchingProduct) {
            matchingProduct = merchantProducts.find(p => p.name.toLowerCase() === baseProduct.name.toLowerCase());
        }
        // If still not found, find similar product (same base name)
        if (!matchingProduct) {
            const baseName = baseProduct.name.replace(/\s+\d+$/, '').replace(/\s+v\d+$/, '').trim();
            matchingProduct = merchantProducts.find(p => {
                const productBaseName = p.name.replace(/\s+\d+$/, '').replace(/\s+v\d+$/, '').trim();
                return productBaseName.toLowerCase() === baseName.toLowerCase();
            });
        }
        return {
            merchant,
            product: matchingProduct,
            available: !!matchingProduct,
            totalPrice: matchingProduct ? matchingProduct.price + merchant.deliveryFee : null,
            deliveryFee: merchant.deliveryFee,
            deliveryTime: merchant.deliveryTime,
            rating: merchant.rating
        };
    })
        .filter(option => option.available) // Only show merchants that have the product
        .sort((a, b) => (a.totalPrice || 0) - (b.totalPrice || 0)); // Sort by cheapest total price first
    const response = {
        success: true,
        data: merchantOptions
    };
    res.json(response);
});
