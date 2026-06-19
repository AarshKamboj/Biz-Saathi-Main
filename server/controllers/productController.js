import Product from '../models/Product.js';

// @desc    Get all products
// @route   GET /api/products
export const getProducts = async (req, res) => {
  try {
    // Only fetch products created by the currently logged-in user
    const products = await Product.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new product
// @route   POST /api/products
export const createProduct = async (req, res) => {
  const { name, barcode, category, price, stock } = req.body;

  try {
    // Check if a product with this barcode already exists
    const productExists = await Product.findOne({ barcode });
    if (productExists) {
      return res.status(400).json({ message: 'Product with this barcode already exists' });
    }

    const product = await Product.create({
      user: req.user._id,
      name,
      barcode,
      category,
      costPrice,
      price,
      stock,
      minimumStockLevel,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};