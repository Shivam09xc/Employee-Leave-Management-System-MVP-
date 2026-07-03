import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, LogOut, Shield, UserCheck, User, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout, theme, toggleTheme } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <Shield className="w-3 h-3" /> Admin
          </span>
        );
      case 'manager':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <UserCheck className="w-3 h-3" /> Manager
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <User className="w-3 h-3" /> Employee
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-50 glass-panel px-4 lg:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform duration-300">
            <CalendarDays className="w-5 h-5 text-white animate-float" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-gradient">LeaveFlow</span>
            <span className="hidden sm:inline-block text-xs font-medium text-muted-foreground ml-2 px-2 py-0.5 rounded bg-secondary">
              MVP
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all duration-200"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400 animate-spin-slow" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600" />
          )}
        </button>

        {/* User Profile Info */}
        {user && (
          <div className="flex items-center gap-3 pl-3 border-l border-border/50">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold leading-none text-foreground">
                {user.firstName} {user.lastName}
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">{user.employeeId}</span>
                {getRoleBadge(user.role)}
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border-2 border-primary/40 flex items-center justify-center font-bold text-sm text-primary shadow-inner">
              {user.firstName[0]}
              {user.lastName[0]}
            </div>

            {/* Logout Action */}
            <button
              onClick={logout}
              className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors duration-200"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
