import express from 'express';
import { Merchant, ApiResponse } from '@ecommerce/shared';
import { merchants, products } from '../data/store';

export const merchantRoutes = express.Router();

// Get all merchants
merchantRoutes.get('/', (req, res) => {
  const response: ApiResponse<Merchant[]> = {
    success: true,
    data: merchants
  };
  
  res.json(response);
});

// Get merchant by ID
merchantRoutes.get('/:id', (req, res) => {
  const merchant = merchants.find(m => m.id === req.params.id);
  
  if (!merchant) {
    return res.status(404).json({ success: false, error: 'Merchant not found' });
  }

  const response: ApiResponse<Merchant> = {
    success: true,
    data: merchant
  };
  
  res.json(response);
});

// Get products by merchant
merchantRoutes.get('/:id/products', (req, res) => {
  const merchant = merchants.find(m => m.id === req.params.id);
  
  if (!merchant) {
    return res.status(404).json({ success: false, error: 'Merchant not found' });
  }

  const merchantProducts = products.filter(p => p.merchantId === req.params.id);
  
  const response: ApiResponse<typeof products> = {
    success: true,
    data: merchantProducts
  };
  
  res.json(response);
});