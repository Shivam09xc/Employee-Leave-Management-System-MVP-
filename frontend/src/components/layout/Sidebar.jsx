import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  CalendarPlus,
  History,
  WalletCards,
  Users,
  CheckSquare,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';

const Sidebar = () => {
  const { role } = useAuth();

  const employeeLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Apply for Leave', path: '/leaves/apply', icon: CalendarPlus },
    { name: 'My Applications', path: '/leaves/my-requests', icon: History },
    { name: 'Leave Quota & Balances', path: '/leaves/balances', icon: WalletCards },
  ];

  const managerLinks = [
    { name: 'Team Approvals', path: '/manager/approvals', icon: CheckSquare },
    { name: 'Team Directory', path: '/manager/team', icon: Users },
  ];

  const adminLinks = [
    { name: 'Org Leave Oversight', path: '/admin/all-leaves', icon: ShieldAlert },
    { name: 'Employee Directory', path: '/admin/users', icon: Users },
  ];

  const renderNavSection = (title, links) => (
    <div className="mb-6">
      <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        {title}
      </h3>
      <div className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/25 font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-primary/70 group-hover:text-primary'}`} />
                    <span>{link.name}</span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isActive ? 'translate-x-0.5 opacity-100' : 'opacity-0 group-hover:opacity-60 -translate-x-1 group-hover:translate-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="w-64 glass-panel border-r border-border/40 p-4 shrink-0 min-h-[calc(100vh-69px)] hidden lg:block">
      <div className="py-2">
        {renderNavSection('Employee Workspace', employeeLinks)}
        {(role === 'manager' || role === 'admin') &&
          renderNavSection('Managerial Portal', managerLinks)}
        {role === 'admin' && renderNavSection('System Administration', adminLinks)}
      </div>

      {/* Decorative Help Box */}
      <div className="mt-8 p-4 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/20 text-center">
        <p className="text-xs font-semibold text-foreground">Need Assistance?</p>
        <p className="text-[11px] text-muted-foreground mt-1">
          Contact HR or your direct supervisor for policy exceptions.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
