import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function Billing() {
  const { user } = useAuth();
  const canCreate = ['ADMIN', 'CASHIER'].includes(user?.role);
  const [invoices, setInvoices] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    medicineId: '',
    quantity: 1,
    paymentMethod: 'UPI',
  });

  const load = async () => {
    const [invRes, medRes] = await Promise.all([
      axiosClient.get('/invoices'),
      axiosClient.get('/medicines'),
    ]);
    setInvoices(invRes.data);
    setMedicines(medRes.data);
  };

  useEffect(() => {
    load().catch((err) => setError(String(err)));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axiosClient.post('/invoices', {
        prescriptionId: null,
        paymentMethod: form.paymentMethod,
        items: [{ medicineId: Number(form.medicineId), quantity: Number(form.quantity) }],
      });
      setForm({ medicineId: '', quantity: 1, paymentMethod: 'UPI' });
      load();
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Billing & Invoices</h1>
        <button onClick={() => window.print()} className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm print:hidden">
          Print Page
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}

      {canCreate && (
        <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl shadow grid grid-cols-1 md:grid-cols-4 gap-3 print:hidden">
          <select
            required
            className="border rounded px-2 py-1.5 text-sm"
            value={form.medicineId}
            onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
          >
            <option value="">Select Medicine</option>
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — ₹{m.unitPrice} (Stock: {m.stockQuantity})
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            min="1"
            placeholder="Qty"
            className="border rounded px-2 py-1.5 text-sm"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <select
            className="border rounded px-2 py-1.5 text-sm"
            value={form.paymentMethod}
            onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
          >
            <option value="UPI">UPI</option>
            <option value="CASH">CASH</option>
            <option value="CARD">CARD</option>
          </select>
          <button type="submit" className="bg-teal-600 text-white rounded px-3 py-1.5 text-sm font-medium hover:bg-teal-700">
            Create Invoice
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Invoice #</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Subtotal</th>
              <th className="p-3">Tax (5%)</th>
              <th className="p-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t">
                <td className="p-3 font-medium">{inv.invoiceNumber}</td>
                <td className="p-3">{inv.paymentMethod}</td>
                <td className="p-3">₹{inv.subtotal}</td>
                <td className="p-3">₹{inv.taxAmount}</td>
                <td className="p-3 font-bold">₹{inv.totalAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}