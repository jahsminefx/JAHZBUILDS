export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(dateString);
}

export const INQUIRY_STATUS_COLORS = {
  NEW: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  CONTACTED: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  QUALIFIED: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  WON: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  CLOSED: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300' },
  ARCHIVED: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' }
};
