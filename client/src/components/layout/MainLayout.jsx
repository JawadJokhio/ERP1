import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, FileText, Bell, Settings, 
  Menu, LogOut, Search, Clock, ChevronRight, Sun, Moon, UserCheck
} from 'lucide-react';
import { selectCurrentUser, logout } from '../../store/slices/authSlice';
import { useTheme } from '../../context/ThemeContext';

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    {
      icon: Users,
      label: 'Team',
      path: '/team',
      roles: ['Manager', 'HR']
    },
    { 
      icon: Users, 
      label: 'Employees', 
      path: '/employee', 
      roles: ['Admin', 'HR', 'Executive'] 
    },
    {
      icon: UserCheck,
      label: 'Requests',
      path: '/profile-requests',
      roles: ['Admin', 'HR', 'Executive']
    },
    { icon: Clock, label: 'Attendance', path: '/attendance' },
    { icon: FileText, label: 'Reports', path: '/notifications' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ].filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100 font-sans dark:from-slate-900 dark:to-slate-800">
      {/* Sidebar */}
      <aside className={`
        ${isSidebarOpen ? 'w-64' : 'w-20'} 
        bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-20 dark:bg-slate-800 dark:border-slate-700
      `}>
        <div className="h-16 flex items-center px-6 border-b border-slate-100 shrink-0">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">Z</div>
          {isSidebarOpen && <span className="ml-3 font-bold text-slate-800 text-lg">Zenith Flow</span>}
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                w-full flex items-center px-3 py-2.5 rounded-lg transition-all group
                ${location.pathname === item.path 
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100'}
              `}
            >
              <item.icon size={20} className={location.pathname === item.path ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} />
              {isSidebarOpen && <span className="ml-3 font-semibold text-sm">{item.label}</span>}
              {isSidebarOpen && location.pathname === item.path && (
                <ChevronRight size={16} className="ml-auto opacity-50" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all dark:text-slate-400 dark:hover:bg-red-900 dark:hover:text-red-400"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="ml-3 font-semibold text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 dark:bg-slate-800 dark:border-slate-700">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-all">
              <Menu size={20} />
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-64 pl-10 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-50 transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100 dark:focus-visible:ring-indigo-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all dark:hover:bg-slate-700">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg relative dark:hover:bg-slate-700">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-all hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none dark:text-slate-100">{user?.username}</p>
                <p className="text-xs font-medium text-slate-500 mt-1 capitalize dark:text-slate-400">{user?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold dark:bg-indigo-900 dark:border-indigo-700 dark:text-indigo-300">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
