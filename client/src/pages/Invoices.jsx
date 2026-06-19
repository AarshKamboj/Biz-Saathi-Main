import { useState, useEffect } from 'react';
import { Download, Receipt, IndianRupee, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import api from '../config/api';

export default function Invoices() {
  const [sales, setSales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all historical sales
  useEffect(() => {
    const fetchSales = async () => {
      try {
        const { data } = await api.get('/sales');
        setSales(data);
      } catch (error) {
        toast.error('Failed to load invoices');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSales();
  }, []);

  // Format date helper
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // --- THE MAGIC: PDF GENERATION ENGINE ---
  const generatePDF = (sale) => {
    // 1. Initialize an A4 sized PDF
    const doc = new jsPDF();
    
    // 2. Header (Store Branding)
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("BIZSAATHI RETAIL", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Tax Invoice / Bill of Supply", 105, 28, { align: "center" });
    
    // Draw a neat line under the header
    doc.setLineWidth(0.5);
    doc.line(14, 35, 196, 35);

    // 3. Invoice Details (Left Side)
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Invoice ID:`, 14, 45);
    doc.setFont("helvetica", "normal");
    doc.text(`#INV-${sale._id.slice(-6).toUpperCase()}`, 40, 45);
    
    doc.setFont("helvetica", "bold");
    doc.text(`Date:`, 14, 52);
    doc.setFont("helvetica", "normal");
    doc.text(formatDate(sale.createdAt), 40, 52);

    // 4. Customer Details (Right Side)
    doc.setFont("helvetica", "bold");
    doc.text(`Customer:`, 120, 45);
    doc.setFont("helvetica", "normal");
    doc.text(sale.customer ? sale.customer.name : 'Walk-in Customer', 145, 45);
    
    doc.setFont("helvetica", "bold");
    doc.text(`Payment:`, 120, 52);
    doc.setFont("helvetica", "normal");
    doc.text(sale.paymentMethod || 'CASH', 145, 52);

    // 5. Build the Itemized Table
    const tableColumn = ["#", "Item Description", "Qty", "Price", "Total"];
    const tableRows = [];

    sale.items.forEach((item, index) => {
      const itemData = [
        index + 1,
        item.name,
        item.quantity,
        `Rs. ${item.price.toFixed(2)}`,
        `Rs. ${(item.price * item.quantity).toFixed(2)}`
      ];
      tableRows.push(itemData);
    });

    // AutoTable generates perfect mathematical grids
    doc.autoTable({
      startY: 65,
      head: [tableColumn],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }, // Brand Indigo Color
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 10 },
        2: { halign: 'center' },
        3: { halign: 'right' },
        4: { halign: 'right' }
      }
    });

    // 6. Financial Summary Box (Bottom Right)
    const finalY = doc.lastAutoTable.finalY + 10;
    
    doc.setFontSize(10);
    doc.text("Subtotal:", 140, finalY);
    doc.text(`Rs. ${sale.subtotal.toFixed(2)}`, 196, finalY, { align: "right" });
    
    doc.text("GST Tax:", 140, finalY + 7);
    doc.text(`Rs. ${sale.gst.toFixed(2)}`, 196, finalY + 7, { align: "right" });
    
    // Draw line above Grand Total
    doc.line(140, finalY + 10, 196, finalY + 10);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Grand Total:", 140, finalY + 17);
    doc.text(`Rs. ${sale.grandTotal.toFixed(2)}`, 196, finalY + 17, { align: "right" });

    // 7. Footer text
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text("Thank you for your business!", 105, 280, { align: "center" });

    // 8. Trigger Download!
    doc.save(`Invoice_${sale._id.slice(-6).toUpperCase()}.pdf`);
    toast.success('PDF Downloaded!');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoice History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Audit, search, and download PDF receipts for past transactions.</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Invoice ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date & Time</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Total Value</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {isLoading ? (
                <tr><td colSpan="5" className="text-center py-10 text-gray-500">Loading invoices...</td></tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-16">
                    <Receipt className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No invoices generated yet.</p>
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/25 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        #INV-{sale._id.slice(-6).toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {sale.items.length} unique item(s)
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(sale.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {sale.customer ? sale.customer.name : 'Walk-in Customer'}
                      </div>
                      <div className="text-xs font-bold mt-1">
                        <span className={`px-2 py-0.5 rounded-full ${sale.paymentMethod === 'CASH' ? 'bg-green-100 text-green-700' : 'bg-brand-50 text-brand-700'}`}>
                          {sale.paymentMethod || 'UPI'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        ₹{sale.grandTotal.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => generatePDF(sale)}
                        className="inline-flex items-center px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md text-sm font-bold transition-colors shadow-sm border border-indigo-100"
                      >
                        <FileText className="h-4 w-4 mr-1.5" />
                        PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}