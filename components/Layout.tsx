import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { LogOut, Upload, BarChart2, User as UserIcon, Activity } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="bg-red-600 p-1.5 rounded-lg group-hover:bg-red-500 transition-colors">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold text-slate-100 tracking-tight">Apex<span className="text-red-500">Data</span></span>
              </Link>
              <div className="hidden md:block">
                <div className="flex items-baseline space-x-4">
                  <Link
                    to="/"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <BarChart2 className="h-4 w-4" />
                      Dashboard
                    </div>
                  </Link>
                  <Link
                    to="/upload"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/upload')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Upload Session
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-slate-200">{user?.nickname || user?.email}</span>
                <span className="text-xs text-slate-500 uppercase tracking-wider">{user?.country || 'Unknown'}</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                <UserIcon className="h-4 w-4 text-slate-400" />
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-slate-400 hover:text-red-500 hover:bg-slate-800 transition-all"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} ApexData Racing Analytics. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Layout;