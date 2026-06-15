import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  AlertOctagon,
  Megaphone,
  User,
  LogOut,
  Shield,
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    const base = [
      {
        path: '/dashboard',
        name: 'Dashboard',
        icon: <LayoutDashboard className="h-5 w-5" />,
      },
      {
        path: '/complaints',
        name: 'Complaints',
        icon: <FileText className="h-5 w-5" />,
      },
      {
        path: '/emergency',
        name: 'Safety Hub',
        icon: <AlertOctagon className="h-5 w-5" />,
      },
      {
        path: '/notices',
        name: 'Notice Board',
        icon: <Megaphone className="h-5 w-5" />,
      },
      {
        path: '/profile',
        name: 'Profile',
        icon: <User className="h-5 w-5" />,
      },
    ];
    return base;
  };

  const links = getLinks();

  return (
    <aside className="fixed bottom-0 left-0 top-0 z-20 flex w-64 flex-col border-r border-border bg-card text-card-foreground transition-all duration-200">
      {/* Brand logo */}
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Shield className="h-6 w-6 text-primary" />
        <span className="font-heading text-lg font-bold tracking-tight text-foreground">
          Hostel <span className="text-primary">Guardian</span>
        </span>
      </div>

      {/* User Quick Info */}
      <div className="flex flex-col border-b border-border p-6 bg-muted/20">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Logged in as</p>
        <p className="mt-1 font-heading font-semibold text-foreground truncate">{user?.name}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Links Navigation */}
      <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`
            }
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
      </nav>

      {/* Logout Action */}
      <div className="border-t border-border p-4">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          Log Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
