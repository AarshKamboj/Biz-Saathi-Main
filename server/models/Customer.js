import mongoose from 'mongoose';

const customerSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Links the customer to your specific admin account
    },
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
    },
    totalSpent: {
      type: Number,
      default: 0, // We will update this every time they buy something!
    },
    notes: {
      type: String, // For things like "Prefers UPI" or "Owes ₹500"
    }
  },
  {
    timestamps: true,
  }
);

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;