import express from 'express';
import { createSale, getSales } from '../controllers/saleController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Both actions are secured behind our authentication gate
router.route('/')
  .post(protect, createSale)
  .get(protect, getSales);

export default router;