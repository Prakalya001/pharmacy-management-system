import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'ADMIN' });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(form.username, form.email, form.password, form.role);
      } else {
        await login(form.username, form.password);
      }
      navigate('/');
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-slate-800 text-center">
          {isRegister ? 'Create Account' : 'Pharmacy Sign In'}
        </h1>
        {error && <div className="bg-red-50 text-red-600 text-sm p-2.5 rounded">{error}</div>}
        <input
          type="text"
          placeholder="Username"
          required
          className="w-full border rounded-lg px-3 py-2 text-sm"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        {isRegister && (
          <input
            type="email"
            placeholder="Email"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        )}
        <input
          type="password"
          placeholder="Password"
          required
          className="w-full border rounded-lg px-3 py-2 text-sm"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {isRegister && (
          <select
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="ADMIN">ADMIN</option>
            <option value="PHARMACIST">PHARMACIST</option>
            <option value="CASHIER">CASHIER</option>
          </select>
        )}
        <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">
          {isRegister ? 'Register' : 'Login'}
        </button>
        <p className="text-center text-sm text-gray-600">
          <button type="button" onClick={() => setIsRegister(!isRegister)} className="text-teal-600 hover:underline">
            {isRegister ? 'Already have an account? Sign in' : 'Need an account? Register'}
          </button>
        </p>
      </form>
    </div>
  );
}