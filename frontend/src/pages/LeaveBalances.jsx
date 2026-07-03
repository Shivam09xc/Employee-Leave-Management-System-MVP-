import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { WalletCards, CalendarPlus, CheckCircle2, Clock, AlertCircle, Sparkles, ShieldCheck, HelpCircle } from 'lucide-react';

const LeaveBalances = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data: balancesResponse, isLoading: isLoadingBalances, error: balancesError } = useQuery({
    queryKey: ['leave-balances', selectedYear],
    queryFn: async () => {
      const response = await api.get(`/leaves/my-balances?year=${selectedYear}`);
      return response.data.data;
    },
  });

  const { data: typesResponse, isLoading: isLoadingTypes } = useQuery({
    queryKey: ['leave-types'],
    queryFn: async () => {
      const response = await api.get('/leaves/types');
      return response.data.data;
    },
  });

  const isLoading = isLoadingBalances || isLoadingTypes;

  // Compute aggregate stats across paid leaves
  const balances = balancesResponse || [];
  const totalAllocated = balances.reduce((acc, curr) => acc + (curr.leaveTypeId?.isPaid ? curr.totalAllocated : 0), 0);
  const totalUsed = balances.reduce((acc, curr) => acc + curr.used, 0);
  const totalPending = balances.reduce((acc, curr) => acc + curr.pending, 0);
  const totalAvailable = balances.reduce((acc, curr) => acc + (curr.leaveTypeId?.isPaid ? (curr.available !== undefined ? curr.available : Math.max(0, curr.totalAllocated - curr.used - curr.pending)) : 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shadow-sm">
            <WalletCards className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              Leave Quota & Balances <Sparkles className="w-4 h-4 text-emerald-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Monitor your annual allocated quotas, used days, pending approvals, and remaining balances.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="px-3.5 py-2 rounded-xl bg-secondary/50 border border-border text-foreground font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value={new Date().getFullYear()}>{new Date().getFullYear()} Quota</option>
            <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1} Quota</option>
            <option value={new Date().getFullYear() + 1}>{new Date().getFullYear() + 1} Quota</option>
          </select>

          <Link
            to="/leaves/apply"
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200 shrink-0"
          >
            <CalendarPlus className="w-4 h-4" /> Apply for Time Off
          </Link>
        </div>
      </div>

      {/* Aggregate Overview Banner */}
      {!isLoading && balances.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-5 border-l-4 border-l-primary">
            <p className="text-xs text-muted-foreground font-medium">Total Paid Quota</p>
            <p className="text-2xl font-extrabold text-foreground mt-1">{totalAllocated} <span className="text-xs font-normal text-muted-foreground">days</span></p>
          </div>
          <div className="glass-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
            <p className="text-xs text-muted-foreground font-medium">Available Balance</p>
            <p className="text-2xl font-extrabold text-emerald-500 mt-1">{totalAvailable} <span className="text-xs font-normal text-muted-foreground">days</span></p>
          </div>
          <div className="glass-card rounded-2xl p-5 border-l-4 border-l-amber-500">
            <p className="text-xs text-muted-foreground font-medium">Pending Approval</p>
            <p className="text-2xl font-extrabold text-amber-500 mt-1">{totalPending} <span className="text-xs font-normal text-muted-foreground">days</span></p>
          </div>
          <div className="glass-card rounded-2xl p-5 border-l-4 border-l-indigo-500">
            <p className="text-xs text-muted-foreground font-medium">Used / Taken</p>
            <p className="text-2xl font-extrabold text-indigo-500 mt-1">{totalUsed} <span className="text-xs font-normal text-muted-foreground">days</span></p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-6 h-56 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {balancesError && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load balance quotas</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {balancesError.response?.data?.message || 'An error occurred while fetching your leave balances from the server.'}
          </p>
        </div>
      )}

      {/* Balances Grid */}
      {!isLoading && !balancesError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {balances.map((balance) => {
            const typeInfo = balance.leaveTypeId || {};
            const available = balance.available !== undefined ? balance.available : Math.max(0, balance.totalAllocated - balance.used - balance.pending);
            const total = balance.totalAllocated || 1; // Avoid divide by zero
            
            // Progress calculations
            const usedPercentage = Math.min(100, Math.round((balance.used / total) * 100));
            const pendingPercentage = Math.min(100 - usedPercentage, Math.round((balance.pending / total) * 100));

            return (
              <div
                key={balance._id}
                className="glass-card rounded-2xl p-6 hover:border-primary/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-secondary text-secondary-foreground uppercase tracking-wider">
                        {typeInfo.code || 'LV'}
                      </span>
                      <h3 className="text-lg font-bold text-foreground mt-2 group-hover:text-primary transition-colors">
                        {typeInfo.name || 'Leave Type'}
                      </h3>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeInfo.isPaid ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                        {typeInfo.isPaid ? 'Paid Quota' : 'Unpaid Leave'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px] mb-6">
                    {typeInfo.description || 'Standard allocated leave balance.'}
                  </p>

                  {/* Main Quota Display */}
                  <div className="flex items-baseline justify-between mb-2">
                    <div>
                      <span className="text-3xl font-extrabold text-foreground">{available}</span>
                      <span className="text-xs text-muted-foreground ml-1">days available</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-medium">
                      Total: <span className="text-foreground font-bold">{balance.totalAllocated}</span>
                    </div>
                  </div>

                  {/* Multi-Segment Progress Bar */}
                  <div className="w-full h-3 bg-secondary rounded-full overflow-hidden flex mb-4 p-0.5">
                    {balance.used > 0 && (
                      <div
                        style={{ width: `${usedPercentage}%` }}
                        className="bg-indigo-500 h-full rounded-l-full transition-all duration-500"
                        title={`Used: ${balance.used} days`}
                      />
                    )}
                    {balance.pending > 0 && (
                      <div
                        style={{ width: `${pendingPercentage}%` }}
                        className="bg-amber-500 h-full transition-all duration-500 animate-pulse"
                        title={`Pending Approval: ${balance.pending} days`}
                      />
                    )}
                    <div
                      style={{ width: `${100 - usedPercentage - pendingPercentage}%` }}
                      className="bg-emerald-500/30 h-full rounded-r-full transition-all duration-500"
                      title={`Available: ${available} days`}
                    />
                  </div>
                </div>

                {/* Footer Metrics */}
                <div className="pt-4 border-t border-border/50 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-secondary/40">
                    <span className="text-muted-foreground flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" /> Used
                    </span>
                    <p className="font-bold text-foreground text-sm mt-0.5">{balance.used} days</p>
                  </div>
                  <div className="p-2 rounded-xl bg-secondary/40">
                    <span className="text-muted-foreground flex items-center justify-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" /> Pending
                    </span>
                    <p className="font-bold text-foreground text-sm mt-0.5">{balance.pending} days</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !balancesError && balances.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <WalletCards className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No leave balances found for {selectedYear}</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            Your annual quota allocation may not have been processed yet by HR or System Admin for this fiscal year.
          </p>
        </div>
      )}
    </div>
  );
};

export default LeaveBalances;
