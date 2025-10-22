import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Cart, CartItem, ApiResponse, Merchant } from '@ecommerce/shared';
import { carts, products, merchants } from '../data/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

export const cartRoutes = express.Router();

cartRoutes.use(authenticateToken);

cartRoutes.get('/', (req: AuthRequest, res) => {
  let cart = carts.find(c => c.userId === req.user!.id);
  
  if (!cart) {
    cart = {
      id: uuidv4(),
      userId: req.user!.id,
      items: [],
      total: 0,
      updatedAt: new Date()
    };
    carts.push(cart);
  }

  const response: ApiResponse<Cart> = {
    success: true,
    data: cart
  };
  
  res.json(response);
});

cartRoutes.post('/add', (req: AuthRequest, res) => {
  const { productId, quantity } = req.body;
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }

  let cart = carts.find(c => c.userId === req.user!.id);
  if (!cart) {
    cart = {
      id: uuidv4(),
      userId: req.user!.id,
      items: [],
      total: 0,
      updatedAt: new Date()
    };
    carts.push(cart);
  }

  const existingItem = cart.items.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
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

  const response: ApiResponse<Cart> = {
    success: true,
    data: cart
  };
  
  res.json(response);
});

cartRoutes.delete('/remove/:productId', (req: AuthRequest, res) => {
  const cart = carts.find(c => c.userId === req.user!.id);
  
  if (!cart) {
    return res.status(404).json({ success: false, error: 'Cart not found' });
  }

  cart.items = cart.items.filter(item => item.productId !== req.params.productId);
  cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cart.updatedAt = new Date();

  const response: ApiResponse<Cart> = {
    success: true,
    data: cart
  };
  
  res.json(response);
});

// Get merchant options for cart
cartRoutes.get('/merchant-options', (req: AuthRequest, res) => {
  const cart = carts.find(c => c.userId === req.user!.id);
  
  if (!cart || cart.items.length === 0) {
    return res.json({ success: true, data: [] });
  }

  const merchantOptions = merchants.map((merchant: Merchant) => {
    const merchantProducts = products.filter(p => p.merchantId === merchant.id);
    
    const items = cart.items.map(cartItem => {
      // Find exact product match first
      let matchingProduct = merchantProducts.find(p => p.id === cartItem.productId);
      
      // If not found, find product with same name
      if (!matchingProduct) {
        matchingProduct = merchantProducts.find(p => 
          p.name.toLowerCase() === cartItem.productName.toLowerCase()
        );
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
    
    let availabilityStatus: 'all_available' | 'partial_available' | 'none_available';
    if (availableItems.length === cart.items.length) {
      availabilityStatus = 'all_available';
    } else if (availableItems.length > 0) {
      availabilityStatus = 'partial_available';
    } else {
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
  }).sort((a: any, b: any) => {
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

  const response: ApiResponse<typeof merchantOptions> = {
    success: true,
    data: merchantOptions
  };
  
  res.json(response);
});

// Select merchant for cart
cartRoutes.post('/select-merchant', (req: AuthRequest, res) => {
  const { merchantId } = req.body;
  const cart = carts.find(c => c.userId === req.user!.id);
  
  if (!cart) {
    return res.status(404).json({ success: false, error: 'Cart not found' });
  }

  cart.selectedMerchantId = merchantId;
  cart.updatedAt = new Date();

  const response: ApiResponse<Cart> = {
    success: true,
    data: cart
  };
  
  res.json(response);
});