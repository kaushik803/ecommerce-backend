"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cartRoutes = void 0;
const express_1 = __importDefault(require("express"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.cartRoutes = express_1.default.Router();
exports.cartRoutes.use(auth_1.authenticateToken);
exports.cartRoutes.get('/', (req, res) => {
    let cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart) {
        cart = {
            id: (0, uuid_1.v4)(),
            userId: req.user.id,
            items: [],
            total: 0,
            updatedAt: new Date()
        };
        store_1.carts.push(cart);
    }
    const response = {
        success: true,
        data: cart
    };
    res.json(response);
});
exports.cartRoutes.post('/add', (req, res) => {
    const { productId, quantity } = req.body;
    const product = store_1.products.find(p => p.id === productId);
    if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
    }
    let cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart) {
        cart = {
            id: (0, uuid_1.v4)(),
            userId: req.user.id,
            items: [],
            total: 0,
            updatedAt: new Date()
        };
        store_1.carts.push(cart);
    }
    const existingItem = cart.items.find(item => item.productId === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    }
    else {
        cart.items.push({
            productId,
            productName: product.name,
            quantity,
            price: product.price,
            merchantId: product.merchantId,
            merchantName: product.merchantName
        });
    }
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cart.updatedAt = new Date();
    const response = {
        success: true,
        data: cart
    };
    res.json(response);
});
exports.cartRoutes.delete('/remove/:productId', (req, res) => {
    const cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart) {
        return res.status(404).json({ success: false, error: 'Cart not found' });
    }
    cart.items = cart.items.filter(item => item.productId !== req.params.productId);
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cart.updatedAt = new Date();
    const response = {
        success: true,
        data: cart
    };
    res.json(response);
});
// Get merchant options for cart
exports.cartRoutes.get('/merchant-options', (req, res) => {
    const cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart || cart.items.length === 0) {
        return res.json({ success: true, data: [] });
    }
    const merchantOptions = store_1.merchants.map((merchant) => {
        const merchantProducts = store_1.products.filter(p => p.merchantId === merchant.id);
        const items = cart.items.map(cartItem => {
            // Find exact product match first
            let matchingProduct = merchantProducts.find(p => p.id === cartItem.productId);
            // If not found, find product with same name
            if (!matchingProduct) {
                matchingProduct = merchantProducts.find(p => p.name.toLowerCase() === cartItem.productName.toLowerCase());
            }
            // If still not found, find similar product (same base name)
            if (!matchingProduct) {
                const baseName = cartItem.productName.replace(/\s+\d+$/, '').replace(/\s+v\d+$/, '').trim();
                matchingProduct = merchantProducts.find(p => {
                    const productBaseName = p.name.replace(/\s+\d+$/, '').replace(/\s+v\d+$/, '').trim();
                    return productBaseName.toLowerCase() === baseName.toLowerCase();
                });
            }
            return {
                productId: cartItem.productId,
                productName: cartItem.productName,
                quantity: cartItem.quantity,
                price: matchingProduct ? matchingProduct.price : cartItem.price,
                available: !!matchingProduct,
                alternativeProduct: matchingProduct
            };
        });
        const availableItems = items.filter(item => item.available);
        const totalCost = availableItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const finalTotal = totalCost + merchant.deliveryFee;
        let availabilityStatus;
        if (availableItems.length === cart.items.length) {
            availabilityStatus = 'all_available';
        }
        else if (availableItems.length > 0) {
            availabilityStatus = 'partial_available';
        }
        else {
            availabilityStatus = 'none_available';
        }
        return {
            merchant,
            items,
            totalCost,
            deliveryFee: merchant.deliveryFee,
            finalTotal,
            deliveryTime: merchant.deliveryTime,
            availabilityStatus
        };
    }).sort((a, b) => {
        // Sort by availability first (all available items first)
        if (a.availabilityStatus === 'all_available' && b.availabilityStatus !== 'all_available') {
            return -1;
        }
        if (b.availabilityStatus === 'all_available' && a.availabilityStatus !== 'all_available') {
            return 1;
        }
        // Then sort by cheapest total price
        return a.finalTotal - b.finalTotal;
    });
    const response = {
        success: true,
        data: merchantOptions
    };
    res.json(response);
});
// Select merchant for cart
exports.cartRoutes.post('/select-merchant', (req, res) => {
    const { merchantId } = req.body;
    const cart = store_1.carts.find(c => c.userId === req.user.id);
    if (!cart) {
        return res.status(404).json({ success: false, error: 'Cart not found' });
    }
    cart.selectedMerchantId = merchantId;
    cart.updatedAt = new Date();
    const response = {
        success: true,
        data: cart
    };
    res.json(response);
});
