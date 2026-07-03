import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { ShieldAlert, CheckCircle2, XCircle, Clock, Ban, AlertCircle, Sparkles, Filter, ChevronLeft, ChevronRight, MessageSquare, ExternalLink, Building2, Search, ShieldCheck } from 'lucide-react';

const AdminAllLeaves = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  // Modal state for admin review / override
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalAction, setModalAction] = useState(null); // 'approve' | 'reject'
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['all-requests', statusFilter, page],
    queryFn: async () => {
      let url = `/leaves/all-requests?page=${page}&limit=${limit}`;
      if (statusFilter) {
        url += `&status=${statusFilter}`;
      }
      const res = await api.get(url);
      return res.data;
    },
  });

  const requests = response?.data || [];
  const meta = response?.meta || { page: 1, totalPages: 1, total: 0 };

  const filteredRequests = requests.filter((req) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    const u = req.userId || {};
    const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    return (
      fullName.includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.employeeId?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q) ||
      req.requestNumber?.toLowerCase().includes(q)
    );
  });

  const overrideMutation = useMutation({
    mutationFn: async ({ id, action, managerComment }) => {
      const res = await api.patch(`/leaves/${id}/${action}`, { managerComment });
      return res.data;
    },
    onSuccess: (_, variables) => {
      toast.success(`Admin override (${variables.action}) executed successfully.`);
      queryClient.invalidateQueries({ queryKey: ['all-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      closeModal();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to execute admin override.';
      toast.error(msg);
    },
  });

  const openModal = (req, actionType) => {
    setSelectedRequest(req);
    setModalAction(actionType);
    setComment('');
    setCommentError('');
  };

  const closeModal = () => {
    setSelectedRequest(null);
    setModalAction(null);
    setComment('');
    setCommentError('');
  };

  const handleConfirmOverride = (e) => {
    e.preventDefault();
    if (modalAction === 'reject' && (!comment || !comment.trim())) {
      setCommentError('An explanation is mandatory when rejecting a leave request.');
      return;
    }
    if (selectedRequest) {
      overrideMutation.mutate({
        id: selectedRequest._id,
        action: modalAction,
        managerComment: comment.trim() || 'Approved via Admin System Override.',
      });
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
    <div className="space-y-6 animate-fade-in relative">
      {/* Header Bar */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold shadow-sm">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              Organization Leave Oversight <Sparkles className="w-4 h-4 text-purple-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              System-wide auditing and administrative override controls across all employee leave records.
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
            placeholder="Filter by employee, ID, or dept..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-secondary/50 border border-border text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-secondary/30 p-1.5 rounded-2xl border border-border">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { label: 'All Company Leaves', value: '' },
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
          System Records: <span className="text-foreground font-bold">{meta.total}</span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 h-28 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load system records</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {error.response?.data?.message || 'An unexpected error occurred while querying organization leave records.'}
          </p>
        </div>
      )}

      {/* Data Table */}
      {!isLoading && !error && filteredRequests.length > 0 && (
        <div className="glass-card rounded-2xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="py-4 px-6">Employee</th>
                  <th className="py-4 px-6">Leave Type</th>
                  <th className="py-4 px-6">Duration Range</th>
                  <th className="py-4 px-6 text-center">Days</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Reviewer Audit Notes</th>
                  <th className="py-4 px-6 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {filteredRequests.map((req) => {
                  const employee = req.userId || {};
                  const type = req.leaveTypeId || {};
                  const reviewer = req.managerId;
                  const isPending = req.status === 'pending';

                  return (
                    <tr key={req._id} className="hover:bg-secondary/30 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground">{employee.firstName} {employee.lastName}</div>
                        <div className="text-xs text-muted-foreground font-mono">{employee.employeeId || 'EMP'} • {employee.department || 'General'}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground">{type.name || 'Leave'}</div>
                        <div className="text-xs text-muted-foreground">{type.code} • {type.isPaid ? 'Paid' : 'Unpaid'}</div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="font-medium text-foreground">
                          {new Date(req.startDate).toLocaleDateString()} — {new Date(req.endDate).toLocaleDateString()}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono">
                          ID: {req.requestNumber || req._id?.slice(-8).toUpperCase()}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <span className="font-extrabold text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-xs">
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
                          <div className="text-[11px] text-purple-500 font-semibold bg-purple-500/10 p-1.5 rounded-lg border border-purple-500/20 mt-1 flex items-start gap-1">
                            <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                            <span>{reviewer?.lastName ? `${reviewer.lastName}: ` : 'Audit: '} {req.managerComment}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground italic">No review comment logged</span>
                        )}
                        {req.attachmentUrl && (
                          <a
                            href={req.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold mt-1"
                          >
                            <ExternalLink className="w-3 h-3" /> Open Cert
                          </a>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {isPending ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openModal(req, 'approve')}
                              title="Admin Override Approve"
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-500 font-bold text-xs border border-emerald-500/20 transition-all"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openModal(req, 'reject')}
                              title="Admin Override Reject"
                              className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 font-bold text-xs border border-red-500/20 transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground font-medium">—</span>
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
      {!isLoading && !error && filteredRequests.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <ShieldAlert className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No organization leave records found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {searchTerm
              ? `No employee leave records match "${searchTerm}". Try broadening your search filter.`
              : 'There are no leave application records logged in the system database for this query.'}
          </p>
        </div>
      )}

      {/* Override Confirmation Modal */}
      {selectedRequest && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 space-y-5 border border-purple-500/40 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-500" /> Admin Override ({modalAction.toUpperCase()})
              </h3>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground">
                <Ban className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>
                Employee: <strong className="text-foreground">{selectedRequest.userId?.firstName} {selectedRequest.userId?.lastName}</strong> ({selectedRequest.userId?.employeeId})
              </p>
              <p>
                Leave Type: <strong className="text-foreground">{selectedRequest.leaveTypeId?.name}</strong> ({selectedRequest.totalWorkingDays} working days)
              </p>
            </div>

            <form onSubmit={handleConfirmOverride} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
                  Admin Audit Note {modalAction === 'reject' && <span className="text-red-500 font-extrabold">* (Mandatory)</span>}
                </label>
                <textarea
                  rows="3"
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (e.target.value.trim()) setCommentError('');
                  }}
                  placeholder={
                    modalAction === 'approve'
                      ? 'Approved by Admin System Override.'
                      : 'Mandatory: State administrative rejection reason...'
                  }
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-secondary/50 border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none ${
                    commentError ? 'border-red-500 bg-red-500/5' : 'border-border'
                  }`}
                />
                {commentError && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {commentError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={overrideMutation.isPending}
                  className={`px-5 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all ${
                    modalAction === 'approve'
                      ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/20'
                      : 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
                  }`}
                >
                  {overrideMutation.isPending ? 'Executing Override...' : `Confirm Override ${modalAction === 'approve' ? 'Approval' : 'Rejection'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAllLeaves;
