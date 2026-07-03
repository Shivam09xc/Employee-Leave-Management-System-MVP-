import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Layout & Guards
import DashboardLayout from './components/layout/DashboardLayout';
import { ProtectedRoute, RoleRoute } from './components/guards/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ApplyLeave from './pages/ApplyLeave';
import MyLeaves from './pages/MyLeaves';
import LeaveBalances from './pages/LeaveBalances';
import ManagerApprovals from './pages/ManagerApprovals';
import ManagerTeam from './pages/ManagerTeam';
import AdminAllLeaves from './pages/AdminAllLeaves';
import AdminUsers from './pages/AdminUsers';

// Configure TanStack Query v5 Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes cache validity
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Workspace Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                {/* All Employees */}
                <Route index element={<Dashboard />} />
                <Route path="leaves/apply" element={<ApplyLeave />} />
                <Route path="leaves/my-requests" element={<MyLeaves />} />
                <Route path="leaves/balances" element={<LeaveBalances />} />

                {/* Managerial Routes */}
                <Route element={<RoleRoute allowedRoles={['manager', 'admin']} />}>
                  <Route path="manager/approvals" element={<ManagerApprovals />} />
                  <Route path="manager/team" element={<ManagerTeam />} />
                </Route>

                {/* Administrative Routes */}
                <Route element={<RoleRoute allowedRoles={['admin']} />}>
                  <Route path="admin/all-leaves" element={<AdminAllLeaves />} />
                  <Route path="admin/users" element={<AdminUsers />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>

        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--foreground))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '0.75rem',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
            },
          }}
        />
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
