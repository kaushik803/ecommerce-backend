import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { User, AuthResponse, ApiResponse } from '@ecommerce/shared';
import { users } from '../data/store';

export const authRoutes = express.Router();

authRoutes.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (users.find(u => u.email === email)) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user: User = {
      id: uuidv4(),
      email,
      name,
      role: 'customer',
      createdAt: new Date()
    };

    users.push({ ...user, password: hashedPassword } as any);

    const token = jwt.sign(user, process.env.JWT_SECRET!, { expiresIn: '24h' });
    
    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: { user, token }
    };
    
    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

authRoutes.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const userWithPassword = users.find(u => u.email === email) as any;

    if (!userWithPassword || !await bcrypt.compare(password, userWithPassword.password)) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const { password: _, ...user } = userWithPassword;
    const token = jwt.sign(user, process.env.JWT_SECRET!, { expiresIn: '24h' });
    
    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: { user, token }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});