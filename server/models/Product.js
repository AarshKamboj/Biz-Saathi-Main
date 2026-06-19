import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: { type: String, required: true },
  barcode: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  
  // -- The New Profit Metrics --
  costPrice: { 
    type: Number, 
    required: true,
    default: 0 
  },
  price: { type: Number, required: true }, // Selling Price
  
  // -- The New Stock Metrics --
  stock: { type: Number, required: true },
  minimumStockLevel: { 
    type: Number, 
    required: true, 
    default: 5 // Warn the user if stock drops to 5 or below
  },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;