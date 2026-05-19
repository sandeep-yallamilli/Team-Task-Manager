import { Search, Plus, Menu } from 'lucide-react';
import { useSelector } from 'react-redux';
import ThemeToggle from '../common/ThemeToggle';
import NotificationsDropdown from '../common/NotificationsDropdown';

const Navbar = ({ title, onMenuClick, theme, onThemeToggle }) => {
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="h-20 surface border-b border-white/10 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-2 hover:bg-white/10 rounded-lg lg:hidden"
        >
          <Menu size={20} className="text-slate-200" />
        </button>
        <h2 className="text-xl md:text-2xl font-bold heading-gradient truncate max-w-[150px] md:max-w-none">{title}</h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative group hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4 group-focus-within:text-sky-300 transition-colors" />
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-white/10 border border-white/20 text-slate-100 placeholder:text-slate-400 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary-500/30 w-64 transition-all"
          />
        </div>

        <NotificationsDropdown />

        <ThemeToggle theme={theme} onToggle={onThemeToggle} />

        {user?.role === 'admin' && (
          <button className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5">
            <Plus size={18} />
            <span>New Project</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
