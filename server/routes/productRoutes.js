import express from 'express';
import { getProducts, createProduct } from '../controllers/productController.js';
import { protect } from '../middlewares/authMiddleware.js';
import Product from '../models/Product.js'; // <-- Added this import to talk to the database

const router = express.Router();

// 1. Live Scanner Lookup Route (Added this missing route)
router.get('/scan/:barcode', protect, async (req, res) => {
  try {
    const product = await Product.findOne({ 
      barcode: req.params.barcode, 
      user: req.user._id 
    });
    
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found in inventory' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Standard Inventory Routes
router.route('/')
  .get(protect, getProducts)
  .post(protect, createProduct);

export default router;