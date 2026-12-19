import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function Inventory() {
  const { user } = useAuth();
  const canEdit = ['ADMIN', 'PHARMACIST'].includes(user?.role);
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '', manufacturer: '', batchNumber: '', expiryDate: '', stockQuantity: 0, unitPrice: 0, reorderLevel: 10,
  });

  const fetchMedicines = async (q = '') => {
    const { data } = await axiosClient.get('/medicines', { params: q ? { search: q } : {} });
    setMedicines(data);
  };

  useEffect(() => { fetchMedicines(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await axiosClient.post('/medicines', form);
    setForm({ name: '', manufacturer: '', batchNumber: '', expiryDate: '', stockQuantity: 0, unitPrice: 0, reorderLevel: 10 });
    fetchMedicines(search);
  };

  const handleDelete = async (id) => {
    await axiosClient.delete(`/medicines/${id}`);
    fetchMedicines(search);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Inventory</h1>
        <input
          type="text"
          placeholder="Search medicine..."
          className="border rounded-lg px-3 py-1.5 text-sm"
          value={search}
          onChange={(e) => { setSearch(e.target.value); fetchMedicines(e.target.value); }}
        />
      </div>

      {canEdit && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded-xl shadow grid grid-cols-2 md:grid-cols-4 gap-3">
          <input required placeholder="Name" className="border rounded px-2 py-1.5 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Manufacturer" className="border rounded px-2 py-1.5 text-sm" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          <input required placeholder="Batch #" className="border rounded px-2 py-1.5 text-sm" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
          <input required type="date" className="border rounded px-2 py-1.5 text-sm" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          <input required type="number" placeholder="Stock" className="border rounded px-2 py-1.5 text-sm" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} />
          <input required type="number" step="0.01" placeholder="Price" className="border rounded px-2 py-1.5 text-sm" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })} />
          <input type="number" placeholder="Reorder Level" className="border rounded px-2 py-1.5 text-sm" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} />
          <button type="submit" className="bg-teal-600 text-white rounded px-3 py-1.5 text-sm font-medium hover:bg-teal-700">Add Medicine</button>
        </form>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Name</th><th className="p-3">Batch</th><th className="p-3">Expiry</th>
              <th className="p-3">Stock</th><th className="p-3">Price</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="p-3 font-medium">{m.name}</td>
                <td className="p-3">{m.batchNumber}</td>
                <td className="p-3">{m.expiryDate}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.stockQuantity <= m.reorderLevel ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                    {m.stockQuantity}
                  </span>
                </td>
                <td className="p-3">₹{m.unitPrice}</td>
                <td className="p-3">
                  {user?.role === 'ADMIN' && (
                    <button onClick={() => handleDelete(m.id)} className="text-red-600 hover:underline text-xs">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}