import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, AlertTriangle, ShieldAlert } from 'lucide-react';

const Navbar = () => {
  const { toggleTheme, isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  // Helper to format the current view title
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Dashboard Overview';
    if (path.includes('complaints')) return 'Complaints Management';
    if (path.includes('emergency')) return 'Emergency Safety Hub';
    if (path.includes('notices')) return 'Bulletin & Notices';
    if (path.includes('profile')) return 'User Account Profile';
    return 'Hostel Guardian';
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-border bg-background/85 px-8 backdrop-blur-md transition-all duration-200">
      {/* Title */}
      <div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {getPageTitle()}
        </h1>
      </div>

      {/* Quick Action Tray */}
      <div className="flex items-center gap-4">
        {/* Rapid Panic Button for Students */}
        {user?.role === 'student' && (
          <Link
            to="/emergency"
            className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-red-600/20 hover:bg-red-700 hover:shadow-lg hover:shadow-red-700/30 transition-all duration-200 animate-pulse"
          >
            <ShieldAlert className="h-4 w-4" />
            <span className="hidden sm:inline">Trigger Panic Alert</span>
          </Link>
        )}

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200"
          aria-label="Toggle Theme"
        >
          {isDark ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-indigo-600" />}
        </button>

        {/* Hostel Tag */}
        <div className="hidden items-center gap-2 rounded-xl border border-border bg-card px-4 py-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse"></span>
          <span className="text-xs font-semibold text-muted-foreground">
            {user?.hostelName || 'General'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
