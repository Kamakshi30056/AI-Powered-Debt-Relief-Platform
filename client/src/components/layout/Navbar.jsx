import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/loans': 'Loan Management',
  '/analysis': 'Financial Analysis',
  '/ai-recommendations': 'AI Recommendations',
  '/letter-generator': 'Letter Generator',
  '/history': 'History',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const currentTitle = pageTitles[location.pathname] || 'FinRecovery';
  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-20 w-full bg-slate-900/80 dark:bg-slate-900/80 bg-white/80 backdrop-blur-xl border-b border-slate-700/50 dark:border-slate-700/50 border-slate-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        {/* Left: hamburger + title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-700/60 dark:hover:bg-slate-700/60 hover:bg-slate-100 text-slate-400 dark:text-slate-400 text-slate-600 transition-colors"
            aria-label="Toggle menu"
          >
            <Menu size={22} />
          </button>
          <h1 className="text-lg font-semibold text-white dark:text-white text-slate-900">
            {currentTitle}
          </h1>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-slate-700/60 dark:hover:bg-slate-700/60 hover:bg-slate-100 text-slate-400 dark:text-slate-400 text-slate-600 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 rounded-lg hover:bg-slate-700/60 dark:hover:bg-slate-700/60 hover:bg-slate-100 text-slate-400 dark:text-slate-400 text-slate-600 transition-colors"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-slate-900 dark:ring-slate-900 ring-white" />
          </button>

          {/* User avatar */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-semibold text-sm ml-1 cursor-pointer select-none">
            {userInitial}
          </div>
        </div>
      </div>
    </header>
  );
}
