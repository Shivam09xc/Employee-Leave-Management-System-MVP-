import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { CalendarPlus, History, WalletCards, CheckSquare, Shield, ArrowRight, Sparkles, Clock, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { user, role } = useAuth();

  return (
    <div className="space-y-6">
      {/* Welcome Banner Card */}
      <div className="glass-card rounded-3xl p-6 md:p-8 relative overflow-hidden border-primary/20 bg-gradient-to-r from-primary/10 via-accent/5 to-transparent">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> {role.toUpperCase()} WORKSPACE
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            Welcome back, <span className="text-gradient">{user?.firstName}!</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mt-2">
            Here is your leave administration overview. Easily apply for time off, track application workflows, or review pending team approvals.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <Link
              to="/leaves/apply"
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200"
            >
              <CalendarPlus className="w-4 h-4" /> Apply for Leave
            </Link>
            {(role === 'manager' || role === 'admin') && (
              <Link
                to="/manager/approvals"
                className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-semibold text-sm flex items-center gap-2 border border-border transition-all duration-200"
              >
                <CheckSquare className="w-4 h-4 text-blue-500" /> Review Approvals
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/leaves/balances"
          className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
              <WalletCards className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="font-bold text-foreground">Leave Balances</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Check your remaining quota for Annual, Sick, and Personal leave types.
          </p>
        </Link>

        <Link
          to="/leaves/my-requests"
          className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
              <History className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="font-bold text-foreground">Application History</h3>
          <p className="text-xs text-muted-foreground mt-1">
            View the status and managerial feedback for your submitted requests.
          </p>
        </Link>

        {(role === 'manager' || role === 'admin') ? (
          <Link
            to="/manager/approvals"
            className="glass-card rounded-2xl p-5 hover:border-primary/50 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                <CheckSquare className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="font-bold text-foreground">Team Approvals</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Evaluate, approve, or reject pending leave requests from direct reports.
            </p>
          </Link>
        ) : (
          <div className="glass-card rounded-2xl p-5 border-dashed border-border/60">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <h3 className="font-bold text-foreground">Holiday Schedule</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Company weekends and official public holidays are automatically excluded from leave deductions.
            </p>
          </div>
        )}
      </div>

      {/* Info Notice */}
      <div className="p-4 rounded-2xl bg-secondary/50 border border-border/60 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">Phase 5 Frontend Foundation Active</p>
          <p>
            You are viewing the authenticated React 19 SPA foundation powered by TanStack Query, Axios JWT rotation, and Tailwind CSS HSL design system.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
