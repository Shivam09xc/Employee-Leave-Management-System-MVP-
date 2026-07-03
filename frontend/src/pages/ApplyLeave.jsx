import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { CalendarPlus, Calendar, FileText, Link as LinkIcon, Info, AlertCircle, ArrowRight, CheckCircle2, Sparkles, Clock } from 'lucide-react';

// Zod Schema for frontend validation
const applyLeaveSchema = z.object({
  leaveTypeId: z.string().min(1, 'Please select a leave type'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters long').max(500, 'Reason cannot exceed 500 characters'),
  attachmentUrl: z.string().url('Must be a valid URL (e.g., https://...)').optional().or(z.literal('')),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.endDate) >= new Date(data.startDate);
  }
  return true;
}, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

// Helper: Calculate working days excluding weekends (Sat/Sun)
const calculateWorkingDays = (startStr, endStr) => {
  if (!startStr || !endStr) return 0;
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;

  let count = 0;
  let cur = new Date(start);
  while (cur <= end) {
    const dayOfWeek = cur.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

const ApplyLeave = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [estimatedDays, setEstimatedDays] = useState(0);

  const { data: leaveTypes = [], isLoading: isLoadingTypes } = useQuery({
    queryKey: ['leave-types'],
    queryFn: async () => {
      const res = await api.get('/leaves/types');
      return res.data.data;
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applyLeaveSchema),
    defaultValues: {
      leaveTypeId: '',
      startDate: '',
      endDate: '',
      reason: '',
      attachmentUrl: '',
    },
  });

  const watchLeaveTypeId = watch('leaveTypeId');
  const watchStartDate = watch('startDate');
  const watchEndDate = watch('endDate');

  const selectedLeaveType = leaveTypes.find((t) => t._id === watchLeaveTypeId);

  useEffect(() => {
    const days = calculateWorkingDays(watchStartDate, watchEndDate);
    setEstimatedDays(days);
  }, [watchStartDate, watchEndDate]);

  const mutation = useMutation({
    mutationFn: async (formData) => {
      const payload = {
        ...formData,
        attachmentUrl: formData.attachmentUrl || undefined,
      };
      const res = await api.post('/leaves', payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success('Leave application submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      navigate('/leaves/my-requests');
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to submit leave application.';
      toast.error(msg);
    },
  });

  const onSubmit = (data) => {
    if (selectedLeaveType?.requiresAttachment && !data.attachmentUrl) {
      toast.error(`A valid medical/attachment URL is strictly required for ${selectedLeaveType.name}.`);
      return;
    }
    mutation.mutate(data);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-primary/10 via-secondary/20 to-transparent border-primary/20">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-bold shadow-lg shadow-primary/30 shrink-0">
            <CalendarPlus className="w-7 h-7" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold mb-1">
              <Sparkles className="w-3 h-3" /> AUTOMATED CALCULATION ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground">
              Apply for Time Off
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              Submit your request. Company weekends (Sat/Sun) and public holidays are automatically excluded from quota deduction.
            </p>
          </div>
        </div>
      </div>

      {/* Main Form Card */}
      <form onSubmit={handleSubmit(onSubmit)} className="glass-card rounded-3xl p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Leave Type Selector */}
          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
              Select Leave Type <span className="text-red-500">*</span>
            </label>
            <select
              {...register('leaveTypeId')}
              disabled={isLoadingTypes}
              className={`w-full px-4 py-3 rounded-xl bg-secondary/50 border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                errors.leaveTypeId ? 'border-red-500 bg-red-500/5' : 'border-border'
              }`}
            >
              <option value="">-- Choose Leave Type --</option>
              {leaveTypes.map((type) => (
                <option key={type._id} value={type._id}>
                  {type.name} ({type.code}) - {type.isPaid ? 'Paid Quota' : 'Unpaid'} [{type.defaultDays} days/yr]
                </option>
              ))}
            </select>
            {errors.leaveTypeId && (
              <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.leaveTypeId.message}
              </p>
            )}

            {/* Selected Type Notice Card */}
            {selectedLeaveType && (
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex items-start gap-3 mt-3 animate-fade-in">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-foreground">{selectedLeaveType.name} Policy</p>
                  <p className="text-muted-foreground">{selectedLeaveType.description}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="px-2 py-0.5 rounded-md bg-secondary text-foreground font-semibold">
                      {selectedLeaveType.isPaid ? '✔ Paid Quota Deduction' : '✘ Unpaid Leave'}
                    </span>
                    {selectedLeaveType.requiresAttachment ? (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-500 font-semibold border border-amber-500/30">
                        📎 Medical / Proof Cert Mandatory
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 font-semibold">
                        No Attachment Required
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
              Start Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                {...register('startDate')}
                min={new Date().toISOString().split('T')[0]}
                className={`w-full px-4 py-3 rounded-xl bg-secondary/50 border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                  errors.startDate ? 'border-red-500 bg-red-500/5' : 'border-border'
                }`}
              />
            </div>
            {errors.startDate && (
              <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.startDate.message}
              </p>
            )}
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
              End Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                {...register('endDate')}
                min={watchStartDate || new Date().toISOString().split('T')[0]}
                className={`w-full px-4 py-3 rounded-xl bg-secondary/50 border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                  errors.endDate ? 'border-red-500 bg-red-500/5' : 'border-border'
                }`}
              />
            </div>
            {errors.endDate && (
              <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.endDate.message}
              </p>
            )}
          </div>

          {/* Real-time Working Days Calculator Widget */}
          <div className="md:col-span-2 p-5 rounded-2xl bg-gradient-to-r from-secondary via-secondary/70 to-secondary/30 border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Estimated Working Duration</p>
                <p className="text-sm font-bold text-foreground">Excludes Saturdays, Sundays & Official Holidays</p>
              </div>
            </div>
            <div className="flex items-baseline gap-2 bg-background/80 px-5 py-3 rounded-xl border border-border/80 shadow-sm">
              <span className="text-3xl font-extrabold text-primary">{estimatedDays}</span>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Working Days</span>
            </div>
          </div>

          {/* Reason Input */}
          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
              Leave Reason & Details <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="4"
              {...register('reason')}
              placeholder="Provide a clear, professional explanation for your leave request..."
              className={`w-full px-4 py-3 rounded-xl bg-secondary/50 border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none ${
                errors.reason ? 'border-red-500 bg-red-500/5' : 'border-border'
              }`}
            />
            {errors.reason && (
              <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.reason.message}
              </p>
            )}
          </div>

          {/* Attachment URL */}
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-muted-foreground" /> Document URL / Medical Certificate
                {selectedLeaveType?.requiresAttachment ? (
                  <span className="text-red-500 font-extrabold"> (Mandatory for {selectedLeaveType.code})</span>
                ) : (
                  <span className="text-muted-foreground font-normal"> (Optional)</span>
                )}
              </label>
            </div>
            <input
              type="text"
              {...register('attachmentUrl')}
              placeholder="https://storage.company.com/certificates/medical-note.pdf"
              className={`w-full px-4 py-3 rounded-xl bg-secondary/50 border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                errors.attachmentUrl ? 'border-red-500 bg-red-500/5' : 'border-border'
              }`}
            />
            <p className="text-[11px] text-muted-foreground">
              Paste a secure storage link to your supporting documents or medical diagnosis certificate if required.
            </p>
            {errors.attachmentUrl && (
              <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.attachmentUrl.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-semibold text-sm transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || mutation.isPending || estimatedDays === 0}
            className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200"
          >
            {isSubmitting || mutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                Submit Leave Application <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplyLeave;
