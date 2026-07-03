import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Users, Building2, Mail, Shield, CheckCircle2, XCircle, Search, Sparkles, AlertCircle, ChevronLeft, ChevronRight, UserCheck } from 'lucide-react';

const ManagerTeam = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['team-directory', page],
    queryFn: async () => {
      const res = await api.get(`/users?page=${page}&limit=${limit}`);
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

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20 text-xs font-bold uppercase">
            <Shield className="w-3 h-3" /> Admin
          </span>
        );
      case 'manager':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 text-xs font-bold uppercase">
            <UserCheck className="w-3 h-3" /> Manager
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold uppercase">
            Employee
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              Team Directory <Sparkles className="w-4 h-4 text-blue-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Review direct reports, department assignments, contact information, and current account status.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, ID, or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-secondary/50 border border-border text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-6 h-48 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load team directory</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {error.response?.data?.message || 'An unexpected error occurred while fetching employees from the server.'}
          </p>
        </div>
      )}

      {/* Directory Grid */}
      {!isLoading && !error && filteredUsers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => {
            const manager = u.managerId;

            return (
              <div
                key={u._id}
                className="glass-card rounded-2xl p-6 hover:border-primary/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center font-bold text-primary text-lg border border-primary/20 shadow-sm">
                        {u.firstName ? u.firstName[0] : 'E'}{u.lastName ? u.lastName[0] : ''}
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground text-base group-hover:text-primary transition-colors">
                          {u.firstName} {u.lastName}
                        </h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-secondary text-muted-foreground font-bold">
                          {u.employeeId || 'EMP'}
                        </span>
                      </div>
                    </div>
                    <div>
                      {getRoleBadge(u.role)}
                    </div>
                  </div>

                  {/* Details List */}
                  <div className="space-y-2.5 text-xs text-muted-foreground my-4 pt-2 border-t border-border/60">
                    <div className="flex items-center gap-2 text-foreground font-medium">
                      <Building2 className="w-4 h-4 text-primary shrink-0" />
                      <span>Department: <strong className="text-foreground">{u.department || 'General'}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                      <a href={`mailto:${u.email}`} className="hover:text-primary transition-colors line-clamp-1">
                        {u.email}
                      </a>
                    </div>
                    {manager && (
                      <div className="flex items-center gap-2 bg-secondary/40 p-2 rounded-xl text-[11px]">
                        <span className="font-semibold text-muted-foreground">Reports to:</span>
                        <strong className="text-foreground">{manager.firstName} {manager.lastName}</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Status */}
                <div className="pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium">Account Status</span>
                  {u.isActive ? (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                      <CheckCircle2 className="w-4 h-4" /> Active Account
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-500 font-bold">
                      <XCircle className="w-4 h-4" /> Inactive / Suspended
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!isLoading && !error && meta.totalPages > 1 && (
        <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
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

      {/* Empty State */}
      {!isLoading && !error && filteredUsers.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No team members found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {searchTerm
              ? `No team members match the search term "${searchTerm}". Try clearing your search query.`
              : 'There are currently no direct reports assigned to your management hierarchy in the system.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ManagerTeam;
