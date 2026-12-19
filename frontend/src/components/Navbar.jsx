import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Pill, FileText, Receipt, LayoutDashboard, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-6">
        <span className="font-bold text-lg text-teal-400">PharmaCare</span>
        <div className="flex gap-4 text-sm">
          <Link to="/" className="flex items-center gap-1 hover:text-teal-300">
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link to="/inventory" className="flex items-center gap-1 hover:text-teal-300">
            <Pill size={16} /> Inventory
          </Link>
          {['ADMIN', 'PHARMACIST'].includes(user.role) && (
            <Link to="/prescriptions" className="flex items-center gap-1 hover:text-teal-300">
              <FileText size={16} /> Prescriptions
            </Link>
          )}
          <Link to="/billing" className="flex items-center gap-1 hover:text-teal-300">
            <Receipt size={16} /> Billing
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="bg-slate-700 px-2.5 py-1 rounded text-xs font-medium">
          {user.username} · {user.role}
        </span>
        <button onClick={handleLogout} className="flex items-center gap-1 text-red-300 hover:text-red-200">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
}