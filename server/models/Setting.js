import mongoose from 'mongoose';

const settingSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true, // One settings configuration profile per business account
      ref: 'User',
    },
    storeName: {
      type: String,
      required: true,
      default: 'BizSaathi Billing',
    },
    gstPercentage: {
      type: Number,
      required: true,
      default: 18,
    },
    phone: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      default: '',
    },
    receiptFooter: {
      type: String,
      default: 'Thank you for your business!',
    }
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model('Setting', settingSchema);
export default Setting;