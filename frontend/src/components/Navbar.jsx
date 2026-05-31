import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, LogOut, FileSignature, FileSearch, ShieldAlert, Activity } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <ShieldCheck className="h-8 w-8 text-white mr-2" />
              <span className="text-white font-bold text-xl tracking-tight">DSA Security</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
              <Link to="/sign" className="text-indigo-100 hover:bg-indigo-500 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
                <FileSignature className="w-4 h-4 mr-1" /> Sign
              </Link>
              <Link to="/verify" className="text-indigo-100 hover:bg-indigo-500 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
                <FileSearch className="w-4 h-4 mr-1" /> Verify
              </Link>
              <Link to="/simulate" className="text-indigo-100 hover:bg-indigo-500 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
                <ShieldAlert className="w-4 h-4 mr-1" /> Attack Sim
              </Link>
              <Link to="/performance" className="text-indigo-100 hover:bg-indigo-500 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
                <Activity className="w-4 h-4 mr-1" /> Metrics
              </Link>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-white text-sm mr-4">Hi, {user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-indigo-100 hover:bg-indigo-500 p-2 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
