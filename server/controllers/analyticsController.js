import Sale from '../models/Sale.js';
import Product from '../models/Product.js';

export const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const products = await Product.find({ user: userId });
    const sales = await Sale.find({ user: userId }).sort({ createdAt: -1 }); // Sort newest first

    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.stock <= 10).length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.grandTotal, 0);
    const totalSalesCount = sales.length;

    // Grab the 4 most recent sales for the new UI list
    const recentSales = sales.slice(0, 4);

    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toLocaleDateString('en-US', { weekday: 'short' }); 

      const dayRevenue = sales
        .filter(sale => new Date(sale.createdAt).toDateString() === date.toDateString())
        .reduce((sum, sale) => sum + sale.grandTotal, 0);

      chartData.push({ name: dateString, revenue: dayRevenue });
    }

    res.json({
      totalRevenue,
      totalProducts,
      lowStockCount,
      totalSalesCount,
      chartData,
      recentSales // <-- Added this to the response!
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};