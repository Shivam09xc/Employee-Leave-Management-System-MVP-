import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { CheckSquare, CheckCircle2, XCircle, Clock, Ban, AlertCircle, Sparkles, Filter, ChevronLeft, ChevronRight, MessageSquare, ExternalLink, User, Building2, Calendar } from 'lucide-react';

const ManagerApprovals = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal states
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalAction, setModalAction] = useState(null); // 'approve' | 'reject'
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['team-requests', statusFilter, page],
    queryFn: async () => {
      let url = `/leaves/team-requests?page=${page}&limit=${limit}`;
      if (statusFilter) {
        url += `&status=${statusFilter}`;
      }
      const res = await api.get(url);
      return res.data;
    },
  });

  const requests = response?.data || [];
  const meta = response?.meta || { page: 1, totalPages: 1, total: 0 };

  const reviewMutation = useMutation({
    mutationFn: async ({ id, action, managerComment }) => {
      const res = await api.patch(`/leaves/${id}/${action}`, { managerComment });
      return res.data;
    },
    onSuccess: (_, variables) => {
      toast.success(`Leave request ${variables.action === 'approve' ? 'approved' : 'rejected'} successfully.`);
      queryClient.invalidateQueries({ queryKey: ['team-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      closeModal();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to submit review decision.';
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

  const handleConfirmReview = (e) => {
    e.preventDefault();
    if (modalAction === 'reject' && (!comment || !comment.trim())) {
      setCommentError('A clear rejection reason is mandatory.');
      return;
    }
    if (selectedRequest) {
      reviewMutation.mutate({
        id: selectedRequest._id,
        action: modalAction,
        managerComment: comment.trim(),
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
            <Ban className="w-3.5 h-3.5" /> Cancelled by Employee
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
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold shadow-sm">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              Team Leave Approvals <Sparkles className="w-4 h-4 text-blue-500" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Evaluate pending time-off applications from direct reports, review attachments, and record decision notes.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-secondary/30 p-1.5 rounded-2xl border border-border">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { label: 'Pending Action', value: 'pending' },
            { label: 'All Team Requests', value: '' },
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

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 h-32 animate-pulse bg-secondary/30" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card rounded-2xl p-8 text-center border-red-500/30 bg-red-500/5">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h3 className="font-bold text-foreground">Failed to load team requests</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {error.response?.data?.message || 'An unexpected error occurred while querying team leave requests.'}
          </p>
        </div>
      )}

      {/* Requests List Grid */}
      {!isLoading && !error && requests.length > 0 && (
        <div className="space-y-4">
          {requests.map((req) => {
            const employee = req.userId || {};
            const type = req.leaveTypeId || {};
            const isPending = req.status === 'pending';

            return (
              <div
                key={req._id}
                className="glass-card rounded-2xl p-6 border border-border hover:border-primary/40 transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
              >
                <div className="flex items-start gap-4 flex-1">
                  {/* Employee Avatar Badge */}
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center font-bold text-primary text-lg shrink-0 border border-primary/20 shadow-sm">
                    {employee.firstName ? employee.firstName[0] : 'U'}{employee.lastName ? employee.lastName[0] : ''}
                  </div>

                  <div className="space-y-2 flex-1">
                    {/* Header line */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-foreground text-base group-hover:text-primary transition-colors">
                          {employee.firstName} {employee.lastName}
                        </h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-secondary text-muted-foreground">
                          {employee.employeeId || 'EMP'}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {employee.department || 'General'}
                        </span>
                      </div>
                      {getStatusBadge(req.status)}
                    </div>

                    {/* Leave details pill */}
                    <div className="flex flex-wrap items-center gap-3 text-xs bg-secondary/40 px-3.5 py-2 rounded-xl border border-border/50">
                      <span className="font-bold text-foreground text-primary">{type.name} ({type.code})</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-foreground font-semibold flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        {new Date(req.startDate).toLocaleDateString()} — {new Date(req.endDate).toLocaleDateString()}
                      </span>
                      <span className="text-muted-foreground">•</span>
                      <span className="font-extrabold text-foreground bg-primary/10 text-primary px-2 py-0.5 rounded-md">
                        {req.totalWorkingDays} Working Days
                      </span>
                    </div>

                    {/* Reason and Attachments */}
                    <p className="text-xs text-foreground font-medium pt-1">
                      💬 <span className="italic">"{req.reason}"</span>
                    </p>

                    {req.attachmentUrl && (
                      <div className="pt-1">
                        <a
                          href={req.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-xs font-bold border border-emerald-500/20 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> View Supporting Medical Proof / Document
                        </a>
                      </div>
                    )}

                    {/* Review note if reviewed */}
                    {!isPending && req.managerComment && (
                      <div className="p-2.5 rounded-xl bg-secondary/60 border border-border text-xs text-foreground mt-2 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-indigo-500">Reviewer Note: </span>
                          <span>{req.managerComment}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Section */}
                <div className="flex lg:flex-col items-center justify-end gap-2 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-border">
                  {isPending ? (
                    <>
                      <button
                        onClick={() => openModal(req, 'approve')}
                        className="w-full lg:w-36 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => openModal(req, 'reject')}
                        className="w-full lg:w-36 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-red-500/20 transition-all"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground font-medium px-3 py-1 bg-secondary rounded-lg">
                      Reviewed on {new Date(req.reviewedAt || req.updatedAt).toLocaleDateString()}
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
      {!isLoading && !error && requests.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <CheckSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <h3 className="font-bold text-foreground text-base">No team leave requests found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            {statusFilter === 'pending'
              ? 'Great job! There are no pending leave requests waiting for your evaluation.'
              : 'No leave applications match the selected filter criteria for your direct reports.'}
          </p>
        </div>
      )}

      {/* Review Confirmation Modal */}
      {selectedRequest && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 space-y-5 border border-primary/30 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                {modalAction === 'approve' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Approve Application
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" /> Reject Application
                  </>
                )}
              </h3>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground">
                <Ban className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>
                Applicant: <strong className="text-foreground">{selectedRequest.userId?.firstName} {selectedRequest.userId?.lastName}</strong>
              </p>
              <p>
                Leave: <strong className="text-foreground">{selectedRequest.leaveTypeId?.name}</strong> ({selectedRequest.totalWorkingDays} working days)
              </p>
              <p className="italic bg-secondary/50 p-2 rounded-lg mt-2 text-foreground">
                "{selectedRequest.reason}"
              </p>
            </div>

            <form onSubmit={handleConfirmReview} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
                  Reviewer Comment {modalAction === 'reject' && <span className="text-red-500 font-extrabold">* (Mandatory for rejection)</span>}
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
                      ? 'Optional: Enjoy your time off! Keep up the great work.'
                      : 'Mandatory: Please explain why this request is being rejected (e.g. critical release schedule)...'
                  }
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-secondary/50 border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none ${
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
                  disabled={reviewMutation.isPending}
                  className={`px-5 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all ${
                    modalAction === 'approve'
                      ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20'
                      : 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
                  }`}
                >
                  {reviewMutation.isPending ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Confirm {modalAction === 'approve' ? 'Approval' : 'Rejection'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerApprovals;
