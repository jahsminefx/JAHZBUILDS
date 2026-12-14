import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Inbox, 
  FolderKanban, 
  Briefcase, 
  TrendingUp, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area 
} from 'recharts';
import { useDashboardSummary } from '../../hooks/useSettings.js';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { formatDate, INQUIRY_STATUS_COLORS } from '../../utils/formatters.js';

export function AdminDashboardPage() {
  const { data: summary, isLoading, error } = useDashboardSummary();

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
        Failed to load dashboard metrics. Check server connectivity.
      </div>
    );
  }

  const { stats, statusDistribution, monthlyTrend, recentInquiries } = summary;

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-surface-muted">
          Platform overview, inbound enquiry pipeline, and case study activity.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Leads</div>
            <div className="text-2xl font-extrabold text-ink-900 mt-1">{stats.totalInquiries}</div>
            <div className="text-xs text-emerald-600 font-semibold mt-1">
              {stats.newInquiries} pending review
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Qualified Leads</div>
            <div className="text-2xl font-extrabold text-ink-900 mt-1">{stats.qualifiedInquiries}</div>
            <div className="text-xs text-indigo-600 font-semibold mt-1">
              {stats.wonInquiries} converted to won
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Case Studies</div>
            <div className="text-2xl font-extrabold text-ink-900 mt-1">{stats.totalProjects}</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">
              {stats.publishedProjects} published live
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Services</div>
            <div className="text-2xl font-extrabold text-ink-900 mt-1">{stats.totalServices}</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">
              {stats.totalTestimonials} testimonials
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Trend Area Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-ink-900 mb-1">Inquiry Volume (Last 6 Months)</h3>
          <p className="text-xs text-surface-muted mb-6">Inbound lead submissions by month</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="leadGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="inquiries" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#leadGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Status Distribution Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-ink-900 mb-1">Pipeline Status Breakdown</h3>
          <p className="text-xs text-surface-muted mb-6">Distribution across lead stages</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="status" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-ink-900">Recent Inquiries</h3>
            <p className="text-xs text-surface-muted">Latest prospective client briefs</p>
          </div>
          <Link
            to="/admin/inquiries"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-blue hover:text-blue-700"
          >
            <span>View all leads</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Service Interest</th>
                <th className="px-6 py-3">Budget</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Received</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentInquiries && recentInquiries.length > 0 ? (
                recentInquiries.map((inq) => {
                  const statusStyle = INQUIRY_STATUS_COLORS[inq.status] || INQUIRY_STATUS_COLORS.NEW;
                  return (
                    <tr key={inq.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-ink-900">{inq.name}</div>
                        <div className="text-xs text-slate-400">{inq.email}</div>
                      </td>
                      <td className="px-6 py-4 text-ink-800 text-xs font-semibold">
                        {inq.serviceInterest}
                      </td>
                      <td className="px-6 py-4 text-ink-800 text-xs">
                        {inq.budgetRange}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                          {inq.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/inquiries/${inq.id}`}
                          className="text-xs font-bold text-brand-blue hover:underline"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400 text-sm">
                    No inquiries received yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
