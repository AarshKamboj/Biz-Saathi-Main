import Setting from '../models/Setting.js';

// @desc    Get or initialize user business configuration settings
// @route   GET /api/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne({ user: req.user._id });
    
    // If no configuration document exists yet, initialize defaults instantly
    if (!settings) {
      settings = await Setting.create({
        user: req.user._id,
        storeName: 'BizSaathi Billing',
        gstPercentage: 18,
      });
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update configuration profile parameters
// @route   PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const settings = await Setting.findOne({ user: req.user._id });

    if (settings) {
      settings.storeName = req.body.storeName || settings.storeName;
      settings.gstPercentage = typeof req.body.gstPercentage !== 'undefined' ? Number(req.body.gstPercentage) : settings.gstPercentage;
      settings.phone = typeof req.body.phone !== 'undefined' ? req.body.phone : settings.phone;
      settings.address = typeof req.body.address !== 'undefined' ? req.body.address : settings.address;
      settings.receiptFooter = req.body.receiptFooter || settings.receiptFooter;

      const updatedSettings = await settings.save();
      res.json(updatedSettings);
    } else {
      res.status(404).json({ message: 'Settings profile context not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};