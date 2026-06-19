import Setting from '../models/Setting.js';
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js'; 

export const createSale = async (req, res) => {
  try {
    const { items, paymentMethod, customerId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in cart' });
    }

    let subtotal = 0;
    const processedItems = [];

    // Process stock and math
    for (const item of items) {
      // FIX: Ensure this matches the field name coming from your frontend (item.product)
      const product = await Product.findById(item.product); 
      
      if (product) {
        if (product.stock < item.quantity) {
          return res.status(400).json({ message: `Not enough stock for ${product.name}` });
        }
        
        // Update product stock
        product.stock -= item.quantity;
        await product.save();

        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;

        processedItems.push({
          product: product._id,
          name: product.name,
          quantity: item.quantity,
          price: product.price
        });
      }
    }

    // Fetch the user's custom settings (Tax/GST)
    const settings = await Setting.findOne({ user: req.user._id });
    const taxRate = settings ? (settings.gstPercentage / 100) : 0.18;

    const gst = subtotal * taxRate;
    const grandTotal = subtotal + gst;

    // Create the Sale record
    const sale = new Sale({
      user: req.user._id,
      customer: customerId || null, 
      items: processedItems,
      subtotal,
      gst,
      grandTotal,
      paymentMethod
    });

    const createdSale = await sale.save();

    // Update Customer Total Spent (if a customer was selected)
    if (customerId) {
      const customer = await Customer.findById(customerId);
      if (customer) {
        customer.totalSpent += grandTotal;
        await customer.save();
      }
    }

    res.status(201).json(createdSale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSales = async (req, res) => {
  try {
    // Populate the customer name so it shows up on the Invoices page
    const sales = await Sale.find({ user: req.user._id })
      .populate('customer', 'name phone') 
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};