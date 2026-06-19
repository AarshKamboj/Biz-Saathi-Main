import Customer from '../models/Customer.js';

// @desc    Get all customers for the logged-in user
// @route   GET /api/customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new customer
// @route   POST /api/customers
export const createCustomer = async (req, res) => {
  try {
    const { name, phone, email, notes } = req.body;

    const customer = new Customer({
      user: req.user._id,
      name,
      phone,
      email,
      notes
    });

    const createdCustomer = await customer.save();
    res.status(201).json(createdCustomer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};