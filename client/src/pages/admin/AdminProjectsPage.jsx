import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { useAdminProjects, useProjectMutations } from '../../hooks/useProjects.js';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Button } from '../../components/common/Button.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/formatters.js';

export function AdminProjectsPage() {
  const { data: projects, isLoading } = useAdminProjects();
  const { deleteMutation, updateMutation } = useProjectMutations();

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This will also remove its associated media files.`)) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleTogglePublish = async (project) => {
    await updateMutation.mutateAsync({
      id: project.id,
      data: { published: !project.published }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Projects & Case Studies</h1>
          <p className="text-sm text-surface-muted">
            Manage portfolio showcases, screenshots, and live architectural case studies.
          </p>
        </div>
        <Button to="/admin/projects/new" variant="primary" size="md">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>New Project</span>
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Project</th>
                  <th className="px-6 py-3.5">Tech Stack</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Updated</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {p.coverImage && (
                          <img
                            src={p.coverImage}
                            alt=""
                            className="w-12 h-8 rounded object-cover border border-slate-200 flex-shrink-0"
                          />
                        )}
                        <div>
                          <div className="font-bold text-ink-900">{p.title}</div>
                          <div className="text-xs text-slate-400 font-mono">/work/{p.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {p.technologies?.slice(0, 3).map((t) => (
                          <span key={t} className="text-[11px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTogglePublish(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border transition-colors ${
                            p.published
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {p.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{p.published ? 'Published' : 'Draft'}</span>
                        </button>
                        {p.featured && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-brand-orange border border-orange-200 px-1.5 py-0.5 rounded">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {formatDate(p.updatedAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.published && (
                          <Link
                            to={`/work/${p.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-md text-slate-400 hover:text-ink-900 transition-colors"
                            title="View public case study"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/projects/${p.id}/edit`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-brand-blue hover:bg-blue-50 transition-colors"
                          title="Edit project"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12">
            <EmptyState
              title="No projects created"
              description="Start by adding your first engineering case study."
              actionLabel="Add Project"
              actionTo="/admin/projects/new"
            />
          </div>
        )}
      </div>
    </div>
  );
}
