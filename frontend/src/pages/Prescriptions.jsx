import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function Prescriptions() {
  const [list, setList] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    patientName: '',
    doctorName: '',
    medicineId: '',
    quantity: 1,
  });

  const load = async () => {
    const [rxRes, medRes] = await Promise.all([
      axiosClient.get('/prescriptions'),
      axiosClient.get('/medicines'),
    ]);
    setList(rxRes.data);
    setMedicines(medRes.data);
  };

  useEffect(() => {
    load().catch((err) => setError(String(err)));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axiosClient.post('/prescriptions', {
        patientName: form.patientName,
        doctorName: form.doctorName,
        items: [{ medicineId: Number(form.medicineId), quantity: Number(form.quantity) }],
      });
      setForm({ patientName: '', doctorName: '', medicineId: '', quantity: 1 });
      load();
    } catch (err) {
      setError(String(err));
    }
  };

  const dispense = async (id) => {
    setError('');
    try {
      await axiosClient.patch(`/prescriptions/${id}/dispense`);
      load();
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Prescription Queue</h1>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl shadow grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          required
          placeholder="Patient Name"
          className="border rounded px-2 py-1.5 text-sm"
          value={form.patientName}
          onChange={(e) => setForm({ ...form, patientName: e.target.value })}
        />
        <input
          required
          placeholder="Doctor Name"
          className="border rounded px-2 py-1.5 text-sm"
          value={form.doctorName}
          onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
        />
        <select
          required
          className="border rounded px-2 py-1.5 text-sm"
          value={form.medicineId}
          onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
        >
          <option value="">Select Medicine</option>
          {medicines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} (Stock: {m.stockQuantity})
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
        <button type="submit" className="bg-teal-600 text-white rounded px-3 py-1.5 text-sm font-medium hover:bg-teal-700">
          Add Prescription
        </button>
      </form>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Patient</th>
              <th className="p-3">Doctor</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">#{p.id}</td>
                <td className="p-3 font-medium">{p.patientName}</td>
                <td className="p-3">{p.doctorName}</td>
                <td className="p-3">{p.status}</td>
                <td className="p-3">
                  {p.status === 'PENDING' && (
                    <button onClick={() => dispense(p.id)} className="bg-teal-600 text-white px-3 py-1 rounded text-xs hover:bg-teal-700">
                      Dispense
                    </button>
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