import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer', 
    },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
    }
  ],
  subtotal: { type: Number, required: true },
  gst: { type: Number, required: true },
  grandTotal: { type: Number, required: true },
  paymentMethod: { type: String, required: true, default: 'UPI' },
}, { timestamps: true });

export default mongoose.model('Sale', saleSchema);