import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Building, 
  Clock, 
  Calendar, 
  Trash2, 
  Save, 
  Check, 
  MessageSquare 
} from 'lucide-react';
import { useInquiryDetail, useInquiryMutations } from '../../hooks/useInquiries.js';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Button } from '../../components/common/Button.jsx';
import { formatDate, INQUIRY_STATUS_COLORS } from '../../utils/formatters.js';
import { INQUIRY_STATUS_LIST } from '@shared/constants.js';

export function AdminInquiryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: inquiry, isLoading, error } = useInquiryDetail(id);
  const { updateMutation, deleteMutation } = useInquiryMutations();

  const [status, setStatus] = useState('NEW');
  const [notes, setNotes] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (inquiry) {
      setStatus(inquiry.status || 'NEW');
      setNotes(inquiry.notes || '');
    }
  }, [inquiry]);

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !inquiry) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
        <h3 className="text-lg font-bold text-ink-900 mb-2">Inquiry not found</h3>
        <p className="text-sm text-surface-muted mb-6">This inquiry may have been deleted.</p>
        <Button to="/admin/inquiries" variant="primary">
          Back to all inquiries
        </Button>
      </div>
    );
  }

  const handleSave = async () => {
    setSavedSuccess(false);
    await updateMutation.mutateAsync({
      id: inquiry.id,
      data: { status, notes }
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to permanently delete this inquiry from ${inquiry.name}?`)) {
      await deleteMutation.mutateAsync(inquiry.id);
      navigate('/admin/inquiries');
    }
  };

  const statusStyle = INQUIRY_STATUS_COLORS[status] || INQUIRY_STATUS_COLORS.NEW;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back link & actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/inquiries"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Inquiries</span>
        </Link>
        <button
          onClick={handleDelete}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete Lead</span>
        </button>
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-ink-900">{inquiry.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                {status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Received on {formatDate(inquiry.createdAt)} {inquiry.ipAddress ? `· IP: ${inquiry.ipAddress}` : ''}
            </p>
          </div>

          <a
            href={`mailto:${inquiry.email}?subject=Re:%20Your%20inquiry%20with%20JahzBuilds`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs self-start sm:self-auto"
          >
            <Mail className="w-4 h-4" />
            <span>Email Reply</span>
          </a>
        </div>

        {/* Lead Grid Info */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-100">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Contact Details
              </div>
              <div className="text-sm font-semibold text-ink-900">{inquiry.email}</div>
              {inquiry.phone && (
                <div className="text-sm text-slate-600 mt-0.5">{inquiry.phone}</div>
              )}
              {inquiry.businessName && (
                <div className="text-xs text-slate-500 mt-0.5">
                  Business: {inquiry.businessName}
                </div>
              )}
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Preferred Response Channel
              </div>
              <div className="text-sm text-ink-900 font-semibold">
                {inquiry.preferredContactMethod || 'Email'}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Project Scope & Budget
              </div>
              <div className="text-sm font-semibold text-ink-900">{inquiry.serviceInterest}</div>
              <div className="text-sm text-brand-blue font-bold mt-0.5">
                Budget: {inquiry.budgetRange}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Timeline: {inquiry.desiredTimeline}
              </div>
            </div>
          </div>
        </div>

        {/* Full Message Brief */}
        <div className="p-6 sm:p-8 border-b border-slate-100 bg-slate-50/30">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Client Brief / Message
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 text-sm text-ink-900 leading-relaxed whitespace-pre-wrap font-sans">
            {inquiry.message}
          </div>
        </div>

        {/* Lead Management & Status / Notes */}
        <div className="p-6 sm:p-8 space-y-6">
          <h3 className="text-base font-bold text-ink-900">Lead Status & Internal Notes</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
                Pipeline Stage
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-ink-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
              >
                {INQUIRY_STATUS_LIST.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
              Internal Private Notes (Only visible to Jahz)
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record notes from discovery call, proposal details, or follow-up schedule..."
              className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={handleSave}
              isLoading={updateMutation.isPending}
            >
              <Save className="w-4 h-4 mr-1.5" />
              <span>Save Changes</span>
            </Button>
            {savedSuccess && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <Check className="w-4 h-4" />
                <span>Saved successfully</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
