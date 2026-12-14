import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';
import { useAdminTestimonials } from '../../hooks/useSettings.js';
import { testimonialsService } from '../../services/testimonialsService.js';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export function AdminTestimonialsPage() {
  const queryClient = useQueryClient();
  const { data: testimonials, isLoading } = useAdminTestimonials();
  const [editingItem, setEditingItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    clientName: '',
    clientRole: '',
    company: '',
    avatarUrl: '',
    avatarId: '',
    content: '',
    rating: 5,
    featured: true,
    order: 0
  });

  const saveMutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        ...data,
        rating: parseInt(data.rating, 10) || 5,
        order: parseInt(data.order, 10) || 0,
        avatarUrl: data.avatarUrl || null
      };
      if (editingItem?.id) {
        return testimonialsService.updateTestimonial(editingItem.id, payload);
      }
      return testimonialsService.createTestimonial(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      setIsModalOpen(false);
      setEditingItem(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => testimonialsService.deleteTestimonial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    }
  });

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        clientName: item.clientName,
        clientRole: item.clientRole,
        company: item.company,
        avatarUrl: item.avatarUrl || '',
        avatarId: item.avatarId || '',
        content: item.content,
        rating: item.rating || 5,
        featured: !!item.featured,
        order: item.order || 0
      });
    } else {
      setEditingItem(null);
      setFormData({
        clientName: '',
        clientRole: '',
        company: '',
        avatarUrl: '',
        avatarId: '',
        content: '',
        rating: 5,
        featured: true,
        order: (testimonials?.length || 0) + 1
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete testimonial from "${name}"?`)) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Client Testimonials</h1>
          <p className="text-sm text-surface-muted">
            Manage client quotes, ratings, and featured homepage endorsements.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add Testimonial</span>
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : testimonials && testimonials.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {testimonials.map((t) => (
              <div key={t.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-ink-900">{t.clientName}</span>
                    <span className="text-xs text-slate-400">
                      {t.clientRole} · {t.company}
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-surface-muted italic max-w-2xl">
                    "{t.content}"
                  </p>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleOpenModal(t)}
                    className="p-2 rounded-lg text-slate-400 hover:text-brand-blue hover:bg-blue-50 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(t.id, t.clientName)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 text-sm">
            No testimonials added yet.
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                Role / Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Founder & CEO"
                value={formData.clientRole}
                onChange={(e) => setFormData({ ...formData, clientRole: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                Company *
              </label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                Star Rating (1-5)
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              Feedback / Quote *
            </label>
            <textarea
              rows={4}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              Avatar Image URL (Optional)
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.avatarUrl}
              onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-ink-900 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-4 h-4 text-brand-blue rounded"
              />
              <span>Featured on Homepage</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saveMutation.isPending}>
              Save Testimonial
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
