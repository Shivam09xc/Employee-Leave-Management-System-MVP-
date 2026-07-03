import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { Users, Shield, UserCheck, User, Building2, Mail, CheckCircle2, XCircle, Search, Sparkles, AlertCircle, ChevronLeft, ChevronRight, Power, UserX } from 'lucide-react';

const AdminUsers = () => {
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['users-list', roleFilter, page],
    queryFn: async () => {
      let url = `/users?page=${page}&limit=${limit}`;
      if (roleFilter) {
        url += `&role=${roleFilter}`;
      }
      const res = await api.get(url);
      return res.data;
    },
  });

  const users = response?.data || [];
  const meta = response?.meta || { page: 1, totalPages: 1, total: 0 };

  const filteredUsers = users.filter((u) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    return (
      fullName.includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.employeeId?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q)
    );
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await api.patch(`/users/${id}/status`, { isActive });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || 'Account status updated successfully.');
      queryClient.invalidateQueries({ queryKey: ['users-list'] });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update employee account status.';
      toast.error(msg);
    },
  });

  const handleToggleStatus = (user) => {
    if (user.role === 'admin') {
      toast.error('Admins cannot deactivate system administrator accounts.');
      return;
    }
    const actionText = user.isActive ? 'deactivate / suspend' : 'activate / restore';
    if (window.confirm(`Are you sure you want to ${actionText} the account for ${user.firstName} ${user.lastName} (${user.employeeId})?`)) {
      statusMutation.mutate({
        id: user._id,
        isActive: !user.isActive,
      });
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" /> Admin
          </span>
        );
      case 'manager':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 text-xs font-bold uppercase tracking-wider">
            <UserCheck className="w-3.5 h-3.5" /> Manager
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
            <User className="w-3.5 h-3.5" /> Employee
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              User Directory & Account Status <Sparkles className="w-4 h-4 text-purple-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Manage enterprise employee accounts, departmental hierarchies, and activate/suspend system credentials.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, ID, email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-secondary/50 border border-border text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-secondary/30 p-1.5 rounded-2xl border border-border">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { label: 'All Employees', value: '' },
            { label: 'Admins', value: 'admin' },
            { label: 'Managers', value: 'manager' },
            { label: 'Staff Employees', value: 'employee' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setRoleFilter(tab.value);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                roleFilter === tab.value
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          Total Users: <span className="text-foreground font-bold">{meta.total}</span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 h-24 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load user directory</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {error.response?.data?.message || 'An unexpected error occurred while querying organization user accounts.'}
          </p>
        </div>
      )}

      {/* Users Table */}
      {!isLoading && !error && filteredUsers.length > 0 && (
        <div className="glass-card rounded-2xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="py-4 px-6">Employee Profile</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Assigned Manager</th>
                  <th className="py-4 px-6">System Role</th>
                  <th className="py-4 px-6">Account Status</th>
                  <th className="py-4 px-6 text-right">Administrative Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {filteredUsers.map((u) => {
                  const manager = u.managerId;
                  const isAdmin = u.role === 'admin';

                  return (
                    <tr key={u._id} className="hover:bg-secondary/30 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center font-bold text-primary text-sm border border-primary/20 shrink-0">
                            {u.firstName ? u.firstName[0] : 'U'}{u.lastName ? u.lastName[0] : ''}
                          </div>
                          <div>
                            <div className="font-bold text-foreground flex items-center gap-2">
                              {u.firstName} {u.lastName}
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                                {u.employeeId || 'EMP'}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-secondary/60 text-foreground">
                          <Building2 className="w-3.5 h-3.5 text-primary" /> {u.department || 'General'}
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        {manager ? (
                          <div className="text-xs font-medium text-foreground">
                            {manager.firstName} {manager.lastName}
                            <div className="text-[11px] text-muted-foreground font-mono">{manager.employeeId}</div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Top Level / Self</span>
                        )}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        {getRoleBadge(u.role)}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 text-emerald-500 font-bold text-xs bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-500 font-bold text-xs bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20">
                            <XCircle className="w-3.5 h-3.5" /> Inactive / Suspended
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <span className="text-xs text-muted-foreground font-medium px-2.5 py-1 bg-secondary rounded-lg">
                            Protected Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            disabled={statusMutation.isPending}
                            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center justify-end gap-1.5 ml-auto transition-all ${
                              u.isActive
                                ? 'bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 border border-red-500/20'
                                : 'bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-500 border border-emerald-500/20'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            {u.isActive ? 'Deactivate Account' : 'Activate Account'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {meta.totalPages > 1 && (
            <div className="p-4 border-t border-border bg-secondary/20 flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">
                Showing Page <strong className="text-foreground">{meta.page}</strong> of <strong className="text-foreground">{meta.totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-xl bg-secondary hover:bg-secondary/80 disabled:opacity-40 text-foreground transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  disabled={page === meta.totalPages}
                  className="p-2 rounded-xl bg-secondary hover:bg-secondary/80 disabled:opacity-40 text-foreground transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredUsers.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <UserX className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No employee accounts found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {searchTerm
              ? `No user records match the search term "${searchTerm}". Try adjusting your search query.`
              : 'There are no user records matching the selected role criteria.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
