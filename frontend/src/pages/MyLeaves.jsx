import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { History, CalendarPlus, CheckCircle2, Clock, XCircle, Ban, AlertCircle, Sparkles, Filter, ChevronLeft, ChevronRight, MessageSquare, ExternalLink } from 'lucide-react';

const MyLeaves = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['my-requests', statusFilter, page],
    queryFn: async () => {
      let url = `/leaves/my-requests?page=${page}&limit=${limit}`;
      if (statusFilter) {
        url += `&status=${statusFilter}`;
      }
      const res = await api.get(url);
      return res.data;
    },
  });

  const requests = response?.data || [];
  const meta = response?.meta || { page: 1, totalPages: 1, total: 0 };

  const cancelMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.patch(`/leaves/${id}/cancel`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Leave application cancelled successfully.');
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to cancel leave request.';
      toast.error(msg);
    },
  });

  const handleCancel = (id, typeName) => {
    if (window.confirm(`Are you sure you want to cancel your pending request for ${typeName}? This will restore your locked balance quota.`)) {
      cancelMutation.mutate(id);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold animate-pulse">
            <Clock className="w-3.5 h-3.5" /> Pending Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-bold">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-muted-foreground border border-border text-xs font-bold">
            <Ban className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Bar */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold shadow-sm">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              My Leave Applications <Sparkles className="w-4 h-4 text-indigo-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Review historical time-off requests, check live approval workflows, and read managerial decision notes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/leaves/apply"
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200 shrink-0"
          >
            <CalendarPlus className="w-4 h-4" /> New Application
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-secondary/30 p-1.5 rounded-2xl border border-border">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { label: 'All Requests', value: '' },
            { label: 'Pending Review', value: 'pending' },
            { label: 'Approved', value: 'approved' },
            { label: 'Rejected', value: 'rejected' },
            { label: 'Cancelled', value: 'cancelled' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.value
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          Total Found: <span className="text-foreground font-bold">{meta.total}</span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 h-28 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load application history</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {error.response?.data?.message || 'An unexpected error occurred while querying your leave history.'}
          </p>
        </div>
      )}

      {/* Requests Table / Cards */}
      {!isLoading && !error && requests.length > 0 && (
        <div className="glass-card rounded-2xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="py-4 px-6">Request ID</th>
                  <th className="py-4 px-6">Leave Type</th>
                  <th className="py-4 px-6">Date Range</th>
                  <th className="py-4 px-6 text-center">Duration</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Reviewer Notes</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {requests.map((req) => {
                  const type = req.leaveTypeId || {};
                  const reviewer = req.managerId;
                  const isPending = req.status === 'pending';

                  return (
                    <tr key={req._id} className="hover:bg-secondary/30 transition-colors group">
                      <td className="py-4 px-6 font-mono text-xs font-bold text-muted-foreground">
                        {req.requestNumber || req._id?.slice(-8).toUpperCase()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground">{type.name || 'Leave'}</div>
                        <div className="text-xs text-muted-foreground">{type.code} • {type.isPaid ? 'Paid' : 'Unpaid'}</div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="font-medium text-foreground">
                          {new Date(req.startDate).toLocaleDateString()} — {new Date(req.endDate).toLocaleDateString()}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Applied on {new Date(req.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <span className="font-extrabold text-foreground bg-secondary px-2.5 py-1 rounded-lg text-xs">
                          {req.totalWorkingDays} days
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="py-4 px-6 max-w-xs">
                        <div className="text-xs text-foreground font-medium line-clamp-1 mb-0.5" title={req.reason}>
                          💬 "{req.reason}"
                        </div>
                        {req.managerComment ? (
                          <div className="text-[11px] text-indigo-500 font-semibold bg-indigo-500/10 p-1.5 rounded-lg border border-indigo-500/20 mt-1 flex items-start gap-1">
                            <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                            <span>{reviewer?.lastName ? `${reviewer.lastName}: ` : 'Manager: '} {req.managerComment}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground italic">No review notes yet</span>
                        )}
                        {req.attachmentUrl && (
                          <a
                            href={req.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold mt-1"
                          >
                            <ExternalLink className="w-3 h-3" /> View Attachment
                          </a>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {isPending ? (
                          <button
                            onClick={() => handleCancel(req._id, type.name || 'Leave')}
                            disabled={cancelMutation.isPending}
                            className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 font-bold text-xs border border-red-500/20 transition-all duration-200"
                          >
                            Cancel Request
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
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
      {!isLoading && !error && requests.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <History className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No leave applications found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1 mb-6">
            {statusFilter
              ? `You do not have any leave applications matching the "${statusFilter}" status filter.`
              : 'You have not submitted any time-off applications yet. Ready to take a break?'}
          </p>
          <Link
            to="/leaves/apply"
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-primary/25 transition-all"
          >
            <CalendarPlus className="w-4 h-4" /> Submit First Request
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
