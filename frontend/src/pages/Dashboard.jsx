import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalMedicines: 0, lowStock: 0, invoices: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const meds = await axiosClient.get('/medicines');
        const invs = await axiosClient.get('/invoices');
        const low = meds.data.filter((m) => m.stockQuantity <= m.reorderLevel).length;
        setStats({ totalMedicines: meds.data.length, lowStock: low, invoices: invs.data.length });
      } catch {
        // silent for initial empty state
      }
    };
    load();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Welcome, {user?.username}</h1>
      <p className="text-sm text-slate-500 mb-6">Role: {user?.role}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow border-l-4 border-teal-500">
          <p className="text-sm text-slate-500">Total Medicines</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{stats.totalMedicines}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow border-l-4 border-amber-500">
          <p className="text-sm text-slate-500">Low Stock Alerts</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{stats.lowStock}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow border-l-4 border-indigo-500">
          <p className="text-sm text-slate-500">Total Invoices</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{stats.invoices}</p>
        </div>
      </div>
    </div>
  );
}