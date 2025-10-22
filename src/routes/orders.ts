import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Order, ApiResponse } from '@ecommerce/shared';
import { orders, carts } from '../data/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

export const orderRoutes = express.Router();

orderRoutes.use(authenticateToken);

orderRoutes.get('/', (req: AuthRequest, res) => {
  const userOrders = orders.filter(o => o.userId === req.user!.id);
  
  const response: ApiResponse<Order[]> = {
    success: true,
    data: userOrders
  };
  
  res.json(response);
});

orderRoutes.post('/', (req: AuthRequest, res) => {
  const { shippingAddress } = req.body;
  const cart = carts.find(c => c.userId === req.user!.id);
  
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty' });
  }

  const order: Order = {
    id: uuidv4(),
    userId: req.user!.id,
    items: [...cart.items],
    total: cart.total,
    status: 'pending',
    shippingAddress,
    createdAt: new Date()
  };

  orders.push(order);
  
  // Clear cart
  cart.items = [];
  cart.total = 0;
  cart.updatedAt = new Date();

  const response: ApiResponse<Order> = {
    success: true,
    data: order
  };
  
  res.status(201).json(response);
});

orderRoutes.get('/:id', (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === req.params.id && o.userId === req.user!.id);
  
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  const response: ApiResponse<Order> = {
    success: true,
    data: order
  };
  
  res.json(response);
});