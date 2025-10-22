import express from 'express';
import { PantryItem, PantryAlert, ConsumptionLog, ApiResponse } from '@ecommerce/shared';
import { pantryItems, pantryCategories, consumptionLogs, pantryAlerts, productCatalog, products } from '../data/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all pantry items for a user
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const userPantryItems = pantryItems.filter(item => item.userId === userId);
  
  // Calculate alerts for each item
  const now = new Date();
  const itemsWithAlerts = userPantryItems.map(item => {
    const alerts = [];
    
    // Low stock alert
    if (item.percentageLeft <= item.lowStockThreshold) {
      alerts.push({
        type: 'low_stock',
        severity: item.percentageLeft <= 10 ? 'high' : 'medium',
        message: `${item.name} is running low (${item.percentageLeft}% left)`
      });
    }
    
    // Expiry alerts
    if (item.expiryDate) {
      const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry < 0) {
        alerts.push({
          type: 'expired',
          severity: 'high',
          message: `${item.name} expired ${Math.abs(daysUntilExpiry)} days ago`
        });
      } else if (daysUntilExpiry <= 7) {
        alerts.push({
          type: 'expiring_soon',
          severity: daysUntilExpiry <= 2 ? 'high' : 'medium',
          message: `${item.name} expires in ${daysUntilExpiry} days`
        });
      }
    }
    
    return { ...item, alerts };
  });

  res.json({ success: true, data: itemsWithAlerts });
});

// Get pantry categories
router.get('/categories', (req, res) => {
  res.json({ success: true, data: pantryCategories });
});

// Get product catalog for search
router.get('/catalog', (req, res) => {
  const { search } = req.query;
  let results = productCatalog;
  
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    results = productCatalog.filter(item => 
      item.name.toLowerCase().includes(searchLower) ||
      item.brand.toLowerCase().includes(searchLower) ||
      item.category.toLowerCase().includes(searchLower)
    );
  }
  
  res.json({ success: true, data: results });
});

// Get all products for pantry browsing
router.get('/products', (req, res) => {
  const { search, category, page = 1, limit = 20 } = req.query;
  let filteredProducts = products;
  
  // Filter by search query
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredProducts = filteredProducts.filter(product => 
      product.name.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower) ||
      product.category.toLowerCase().includes(searchLower)
    );
  }
  
  // Filter by category
  if (category && typeof category === 'string' && category !== 'all') {
    filteredProducts = filteredProducts.filter(product => 
      product.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  // Pagination
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
  
  res.json({ 
    success: true, 
    data: {
      products: paginatedProducts,
      total: filteredProducts.length,
      page: pageNum,
      totalPages: Math.ceil(filteredProducts.length / limitNum),
      hasMore: endIndex < filteredProducts.length
    }
  });
});

// Add product from main catalog to pantry
router.post('/add-from-catalog/:productId', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const productId = req.params.productId;
  
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const product = products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }

  const {
    quantity = 1,
    unit = 'pieces',
    expiryDate,
    lowStockThreshold = 20,
    notes
  } = req.body;

  // Map product category to pantry category
  const categoryMapping: { [key: string]: string } = {
    'Electronics': 'Pantry Staples',
    'Sports': 'Pantry Staples', 
    'Clothing': 'Pantry Staples',
    'Home': 'Pantry Staples'
  };

  const pantryCategory = categoryMapping[product.category] || 'Pantry Staples';

  const newItem: PantryItem = {
    id: (pantryItems.length + 1).toString(),
    userId,
    name: product.name,
    brand: product.merchantName,
    category: pantryCategory,
    quantity: Number(quantity),
    unit,
    quantityRemaining: Number(quantity),
    percentageLeft: 100,
    expiryDate: expiryDate ? new Date(expiryDate) : undefined,
    addedDate: new Date(),
    lastUpdated: new Date(),
    lowStockThreshold: Number(lowStockThreshold),
    imageUrl: product.imageUrl,
    notes
  };

  pantryItems.push(newItem);
  res.status(201).json({ success: true, data: newItem });
});

// Add new pantry item
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const {
    name,
    brand,
    category,
    quantity,
    unit,
    expiryDate,
    estimatedConsumptionRate,
    lowStockThreshold = 20,
    barcode,
    imageUrl,
    notes
  } = req.body;

  if (!name || !category || !quantity || !unit) {
    return res.status(400).json({ 
      success: false, 
      error: 'Name, category, quantity, and unit are required' 
    });
  }

  const newItem: PantryItem = {
    id: (pantryItems.length + 1).toString(),
    userId,
    name,
    brand,
    category,
    quantity: Number(quantity),
    unit,
    quantityRemaining: Number(quantity),
    percentageLeft: 100,
    expiryDate: expiryDate ? new Date(expiryDate) : undefined,
    addedDate: new Date(),
    lastUpdated: new Date(),
    estimatedConsumptionRate: estimatedConsumptionRate ? Number(estimatedConsumptionRate) : undefined,
    lowStockThreshold: Number(lowStockThreshold),
    barcode,
    imageUrl,
    notes
  };

  pantryItems.push(newItem);
  res.status(201).json({ success: true, data: newItem });
});

// Update pantry item
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const itemId = req.params.id;
  
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const itemIndex = pantryItems.findIndex(item => item.id === itemId && item.userId === userId);
  if (itemIndex === -1) {
    return res.status(404).json({ success: false, error: 'Pantry item not found' });
  }

  const updates = req.body;
  const currentItem = pantryItems[itemIndex];
  
  // Calculate percentage left if quantity remaining is updated
  if (updates.quantityRemaining !== undefined) {
    updates.percentageLeft = Math.round((Number(updates.quantityRemaining) / currentItem.quantity) * 100);
  }
  
  // Update the item
  pantryItems[itemIndex] = {
    ...currentItem,
    ...updates,
    lastUpdated: new Date()
  };

  res.json({ success: true, data: pantryItems[itemIndex] });
});

// Delete pantry item
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const itemId = req.params.id;
  
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const itemIndex = pantryItems.findIndex(item => item.id === itemId && item.userId === userId);
  if (itemIndex === -1) {
    return res.status(404).json({ success: false, error: 'Pantry item not found' });
  }

  pantryItems.splice(itemIndex, 1);
  res.json({ success: true, data: { message: 'Item deleted successfully' } });
});

// Log consumption
router.post('/:id/consume', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const itemId = req.params.id;
  const { quantityConsumed, notes } = req.body;
  
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  if (!quantityConsumed || quantityConsumed <= 0) {
    return res.status(400).json({ success: false, error: 'Valid quantity consumed is required' });
  }

  const itemIndex = pantryItems.findIndex(item => item.id === itemId && item.userId === userId);
  if (itemIndex === -1) {
    return res.status(404).json({ success: false, error: 'Pantry item not found' });
  }

  const item = pantryItems[itemIndex];
  const newQuantityRemaining = Math.max(0, item.quantityRemaining - Number(quantityConsumed));
  const newPercentageLeft = Math.round((newQuantityRemaining / item.quantity) * 100);

  // Update the item
  pantryItems[itemIndex] = {
    ...item,
    quantityRemaining: newQuantityRemaining,
    percentageLeft: newPercentageLeft,
    lastUpdated: new Date()
  };

  // Log the consumption
  const consumptionLog: ConsumptionLog = {
    id: (consumptionLogs.length + 1).toString(),
    pantryItemId: itemId,
    quantityConsumed: Number(quantityConsumed),
    date: new Date(),
    notes
  };
  consumptionLogs.push(consumptionLog);

  res.json({ success: true, data: pantryItems[itemIndex] });
});

// Get consumption history for an item
router.get('/:id/consumption', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const itemId = req.params.id;
  
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  // Verify the item belongs to the user
  const item = pantryItems.find(item => item.id === itemId && item.userId === userId);
  if (!item) {
    return res.status(404).json({ success: false, error: 'Pantry item not found' });
  }

  const itemConsumption = consumptionLogs.filter(log => log.pantryItemId === itemId);
  res.json({ success: true, data: itemConsumption });
});

// Get alerts for user
router.get('/alerts', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const userPantryItems = pantryItems.filter(item => item.userId === userId);
  const alerts: any[] = [];
  const now = new Date();

  userPantryItems.forEach(item => {
    // Low stock alerts
    if (item.percentageLeft <= item.lowStockThreshold) {
      alerts.push({
        id: `low_stock_${item.id}`,
        pantryItemId: item.id,
        itemName: item.name,
        type: 'low_stock',
        severity: item.percentageLeft <= 10 ? 'high' : 'medium',
        message: `${item.name} is running low (${item.percentageLeft}% left)`,
        createdAt: new Date(),
        acknowledged: false
      });
    }

    // Expiry alerts
    if (item.expiryDate) {
      const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry < 0) {
        alerts.push({
          id: `expired_${item.id}`,
          pantryItemId: item.id,
          itemName: item.name,
          type: 'expired',
          severity: 'high',
          message: `${item.name} expired ${Math.abs(daysUntilExpiry)} days ago`,
          createdAt: new Date(),
          acknowledged: false
        });
      } else if (daysUntilExpiry <= 7) {
        alerts.push({
          id: `expiring_${item.id}`,
          pantryItemId: item.id,
          itemName: item.name,
          type: 'expiring_soon',
          severity: daysUntilExpiry <= 2 ? 'high' : 'medium',
          message: `${item.name} expires in ${daysUntilExpiry} days`,
          createdAt: new Date(),
          acknowledged: false
        });
      }
    }
  });

  // Sort by severity (high first)
  alerts.sort((a, b) => {
    const severityOrder: { [key: string]: number } = { high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });

  res.json({ success: true, data: alerts });
});

export default router;