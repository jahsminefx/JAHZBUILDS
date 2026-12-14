import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Inbox, Trash2, ArrowUpRight } from 'lucide-react';
import { useInquiries, useInquiryMutations } from '../../hooks/useInquiries.js';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { formatDate, INQUIRY_STATUS_COLORS } from '../../utils/formatters.js';
import { INQUIRY_STATUS_LIST } from '@shared/constants.js';

export function AdminInquiriesPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: inquiries, isLoading } = useInquiries({
    status: statusFilter,
    search: searchTerm || undefined
  });

  const { deleteMutation } = useInquiryMutations();

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete inquiry from "${name}"?`)) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Inbound Inquiries</h1>
          <p className="text-sm text-surface-muted">
            Manage incoming prospective client leads, briefs, and qualification states.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 rounded-xl border border-slate-200">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-ink-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All
          </button>
          {INQUIRY_STATUS_LIST.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                statusFilter === st
                  ? 'bg-brand-blue text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue"
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : inquiries && inquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Client & Business</th>
                  <th className="px-6 py-3.5">Service Interest</th>
                  <th className="px-6 py-3.5">Budget</th>
                  <th className="px-6 py-3.5">Timeline</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Submitted</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inq) => {
                  const statusStyle = INQUIRY_STATUS_COLORS[inq.status] || INQUIRY_STATUS_COLORS.NEW;
                  return (
                    <tr 
                      key={inq.id} 
                      className="hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <Link to={`/admin/inquiries/${inq.id}`} className="block">
                          <div className="font-bold text-ink-900 group-hover:text-brand-blue transition-colors">
                            {inq.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {inq.email} {inq.businessName ? `· ${inq.businessName}` : ''}
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-ink-800">
                        {inq.serviceInterest}
                      </td>
                      <td className="px-6 py-4 text-xs text-ink-800">
                        {inq.budgetRange}
                      </td>
                      <td className="px-6 py-4 text-xs text-ink-800">
                        {inq.desiredTimeline}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                          {inq.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/inquiries/${inq.id}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-brand-blue hover:bg-blue-50 transition-colors"
                            title="View inquiry"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={(e) => handleDelete(inq.id, inq.name, e)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete inquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12">
            <EmptyState
              icon={Inbox}
              title="No inquiries found"
              description="There are currently no inbound inquiries matching your filter."
            />
          </div>
        )}
      </div>
    </div>
  );
}
