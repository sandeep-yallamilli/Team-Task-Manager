import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  CheckSquare,
  MessageSquare,
  UserCircle2,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import { X as CloseIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Projects', icon: Briefcase, path: '/projects' },
    { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
    { name: 'Chat', icon: MessageSquare, path: '/chat' },
    { name: 'Profile', icon: UserCircle2, path: '/profile' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 surface border-r border-white/10 flex flex-col transition-transform duration-300 transform
        lg:translate-x-0 lg:static lg:inset-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl flex items-center justify-center text-white font-bold text-xl bg-linear-to-br from-sky-500 via-indigo-500 to-violet-500">
                T
              </div>
              <span className="text-xl font-bold heading-gradient tracking-tight">TaskManager</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/10 rounded-lg lg:hidden"
            >
              <CloseIcon size={20} className="text-slate-300" />
            </button>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                    ? 'bg-white/15 text-sky-300 border border-white/15'
                    : 'text-slate-300 hover:bg-white/8 hover:text-slate-100'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon size={20} className="transition-colors" />
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-white/10">
          <Link to="/profile" className="flex items-center gap-3 mb-6 px-2 hover:bg-white/10 p-2 rounded-xl transition-all cursor-pointer">
            <img
              src={user?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
              alt="avatar"
              className="size-10 rounded-full object-cover border-2 border-sky-500/60"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-100 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </Link>
          <button
            onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-3 px-4 py-3 text-rose-300 hover:bg-rose-500/15 rounded-xl transition-all font-medium text-sm"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
