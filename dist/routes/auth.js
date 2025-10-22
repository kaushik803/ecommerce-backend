"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = __importDefault(require("express"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
exports.authRoutes = express_1.default.Router();
exports.authRoutes.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        if (store_1.users.find(u => u.email === email)) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = {
            id: (0, uuid_1.v4)(),
            email,
            name,
            role: 'customer',
            createdAt: new Date()
        };
        store_1.users.push({ ...user, password: hashedPassword });
        const token = jsonwebtoken_1.default.sign(user, process.env.JWT_SECRET, { expiresIn: '24h' });
        const response = {
            success: true,
            data: { user, token }
        };
        res.status(201).json(response);
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Registration failed' });
    }
});
exports.authRoutes.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const userWithPassword = store_1.users.find(u => u.email === email);
        if (!userWithPassword || !await bcryptjs_1.default.compare(password, userWithPassword.password)) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
        const { password: _, ...user } = userWithPassword;
        const token = jsonwebtoken_1.default.sign(user, process.env.JWT_SECRET, { expiresIn: '24h' });
        const response = {
            success: true,
            data: { user, token }
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});
