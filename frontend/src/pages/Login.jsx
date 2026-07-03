import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Shield, UserCheck, User, Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid company email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [activeDemoRole, setActiveDemoRole] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) {
      navigate('/');
    }
  };

  const handleDemoFill = (email, password, roleLabel) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setActiveDemoRole(roleLabel);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4 bg-background">
      {/* Dynamic Background Glowing Blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/30 rounded-full blur-3xl animate-pulse-subtle pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent/30 rounded-full blur-3xl animate-pulse-subtle pointer-events-none delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        {/* Left Side: Brand Story & Features */}
        <div className="lg:col-span-7 space-y-6 text-left p-6 lg:p-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Leave Administration
          </div>
          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight">
            Effortless Time Off, <span className="text-gradient">Zero Friction.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl">
            Streamline employee leave applications, automate working day calculations, and empower managers with real-time analytics and transparent audit trails.
          </p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/50">
            <div>
              <p className="text-2xl font-bold text-foreground">O(1)</p>
              <p className="text-xs text-muted-foreground">Holiday Calculation</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">100%</p>
              <p className="text-xs text-muted-foreground">RBAC Isolated</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">SHA-256</p>
              <p className="text-xs text-muted-foreground">Immutable Audits</p>
            </div>
          </div>
        </div>

        {/* Right Side: Glassmorphism Login Form */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-6 sm:p-8 relative">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-accent mx-auto flex items-center justify-center shadow-lg shadow-primary/30 mb-3">
                <CalendarDays className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Sign In to Portal</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Enter your credentials or select a demo account below
              </p>
            </div>

            {/* Quick Demo Role Switcher */}
            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 text-center">
                Instant One-Click Demo Access
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoFill('admin@company.com', 'Admin@123456', 'admin')}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all duration-200 ${
                    activeDemoRole === 'admin'
                      ? 'bg-purple-500/20 border-purple-500 text-purple-600 dark:text-purple-300 shadow-sm font-bold scale-[1.02]'
                      : 'bg-secondary/50 border-border/50 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <Shield className="w-4 h-4 mb-1 text-purple-500" />
                  <span>Admin</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoFill('sarah.jenkins@company.com', 'Manager@123', 'manager')}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all duration-200 ${
                    activeDemoRole === 'manager'
                      ? 'bg-blue-500/20 border-blue-500 text-blue-600 dark:text-blue-300 shadow-sm font-bold scale-[1.02]'
                      : 'bg-secondary/50 border-border/50 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <UserCheck className="w-4 h-4 mb-1 text-blue-500" />
                  <span>Manager</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoFill('alex.rivera@company.com', 'Employee@123', 'employee')}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all duration-200 ${
                    activeDemoRole === 'employee'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300 shadow-sm font-bold scale-[1.02]'
                      : 'bg-secondary/50 border-border/50 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <User className="w-4 h-4 mb-1 text-emerald-500" />
                  <span>Employee</span>
                </button>
              </div>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="name@company.com"
                    className="w-full bg-secondary/60 border border-border rounded-xl px-3.5 py-2.5 pl-10 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground/60"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive font-medium mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    {...register('password')}
                    placeholder="••••••••"
                    className="w-full bg-secondary/60 border border-border rounded-xl px-3.5 py-2.5 pl-10 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground/60"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive font-medium mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-primary/25 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="text-[11px] text-muted-foreground text-center mt-6">
              Protected by 15-minute stateless JWT rotation & HTTP-only cookies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
