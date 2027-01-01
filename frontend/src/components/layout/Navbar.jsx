import { Link } from 'react-router-dom';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar({ onOpenMobile }) {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back,{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {user?.full_name?.split(' ')[0] || 'there'}
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/applications/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 sm:px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          title="View profile"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-semibold text-white">
            {initials}
          </div>
          <span className="hidden lg:inline text-sm font-medium text-slate-700 dark:text-slate-200 pr-1">
            {user?.full_name}
          </span>
        </Link>
      </div>
    </header>
  );
}
