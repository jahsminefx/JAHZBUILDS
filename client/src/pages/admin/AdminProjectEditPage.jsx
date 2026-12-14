import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  Trash2, 
  Plus, 
  Image as ImageIcon, 
  ExternalLink, 
  CheckCircle2,
  AlertCircle 
} from 'lucide-react';
import { useAdminProjectDetail, useProjectMutations } from '../../hooks/useProjects.js';
import { uploadService } from '../../services/uploadService.js';
import { Button } from '../../components/common/Button.jsx';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';

export function AdminProjectEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const { data: project, isLoading: loadingProject } = useAdminProjectDetail(isNew ? null : id);
  const { createMutation, updateMutation } = useProjectMutations();

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    shortDescription: '',
    overview: '',
    challenge: '',
    solution: '',
    outcome: '',
    technologies: '',
    coverImage: '',
    coverImageId: '',
    liveUrl: '',
    repositoryUrl: '',
    featured: false,
    published: false,
    order: 0,
    images: []
  });

  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (project && !isNew) {
      setFormData({
        title: project.title || '',
        slug: project.slug || '',
        shortDescription: project.shortDescription || '',
        overview: project.overview || '',
        challenge: project.challenge || '',
        solution: project.solution || '',
        outcome: project.outcome || '',
        technologies: project.technologies?.join(', ') || '',
        coverImage: project.coverImage || '',
        coverImageId: project.coverImageId || '',
        liveUrl: project.liveUrl || '',
        repositoryUrl: project.repositoryUrl || '',
        featured: !!project.featured,
        published: !!project.published,
        order: project.order || 0,
        images: (project.images || []).map((img, idx) => ({
          id: img.id,
          url: img.url,
          publicId: img.publicId || '',
          caption: img.caption || '',
          order: img.order !== undefined ? img.order : idx
        }))
      });
    }
  }, [project, isNew]);

  if (!isNew && loadingProject) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCover(true);
    setErrorMessage(null);
    try {
      const result = await uploadService.uploadImage(file, 'jahzbuilds/covers');
      setFormData(prev => ({
        ...prev,
        coverImage: result.url,
        coverImageId: result.publicId
      }));
    } catch (err) {
      setErrorMessage(err.message || 'Image upload failed');
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingGallery(true);
    setErrorMessage(null);
    try {
      const newImages = [];
      for (const file of files) {
        const result = await uploadService.uploadImage(file, 'jahzbuilds/gallery');
        newImages.push({
          url: result.url,
          publicId: result.publicId,
          caption: '',
          order: formData.images.length + newImages.length
        });
      }
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImages]
      }));
    } catch (err) {
      setErrorMessage(err.message || 'Gallery upload failed');
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleRemoveGalleryImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index)
    }));
  };

  const handleCaptionChange = (index, value) => {
    setFormData(prev => {
      const updated = [...prev.images];
      updated[index] = { ...updated[index], caption: value };
      return { ...prev, images: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const techArray = formData.technologies
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    if (techArray.length === 0) {
      setErrorMessage('Please add at least one technology (comma-separated)');
      return;
    }

    if (!formData.coverImage) {
      setErrorMessage('Cover image is required');
      return;
    }

    const payload = {
      ...formData,
      technologies: techArray,
      order: parseInt(formData.order, 10) || 0,
      liveUrl: formData.liveUrl || null,
      repositoryUrl: formData.repositoryUrl || null,
      images: (formData.images || []).map((img, idx) => ({
        url: img.url,
        publicId: img.publicId || `local_${Date.now()}_${idx}`,
        caption: img.caption || '',
        order: img.order !== undefined ? img.order : idx
      }))
    };

    try {
      if (isNew) {
        await createMutation.mutateAsync(payload);
        navigate('/admin/projects');
      } else {
        await updateMutation.mutateAsync({ id, data: payload });
        setSuccessMessage('Case study updated successfully! Gallery images and all details have been saved.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save project');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
        <div className="flex items-center gap-3">
          {!isNew && formData.slug && (
            <Link
              to={`/work/${formData.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-blue hover:underline"
            >
              <span>View Live Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
          <h1 className="text-xl font-bold text-ink-900">
            {isNew ? 'Create New Case Study' : `Edit: ${formData.title}`}
          </h1>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>{successMessage}</span>
            <Link
              to="/admin/projects"
              className="text-xs font-bold text-emerald-700 underline hover:text-emerald-900"
            >
              Return to Project List →
            </Link>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        {/* Core Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              Project Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. JahzJournals Platform"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              URL Slug *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. jahzjournals"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
            Short Description / Excerpt *
          </label>
          <input
            type="text"
            required
            maxLength={250}
            placeholder="High-impact one-sentence summary for project cards"
            value={formData.shortDescription}
            onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
            Technologies (Comma separated) *
          </label>
          <input
            type="text"
            required
            placeholder="React, Node.js, PostgreSQL, Docker, Redis"
            value={formData.technologies}
            onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-brand-blue"
          />
        </div>

        {/* Cover Image Upload (Adaptive Preview) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800">
              Cover Image *
            </label>
            {formData.coverImage && (
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-ink-800 hover:bg-slate-50 cursor-pointer shadow-sm transition-colors">
                <Upload className="w-3.5 h-3.5 text-brand-blue" />
                <span>Replace Cover</span>
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
              </label>
            )}
          </div>

          {formData.coverImage ? (
            <div className="relative w-full rounded-xl border border-slate-200 bg-slate-900/5 p-4 flex flex-col items-center justify-center group overflow-hidden">
              <img
                src={formData.coverImage}
                alt="Project Cover Preview"
                className="w-auto h-auto max-h-96 max-w-full rounded-lg object-contain shadow-sm"
              />
              <button
                type="button"
                onClick={() => setFormData({ ...formData, coverImage: '', coverImageId: '' })}
                className="absolute top-3 right-3 p-2 bg-ink-900/80 hover:bg-rose-600 text-white rounded-lg shadow-md transition-colors"
                title="Remove Cover Image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="w-full h-44 rounded-xl border-2 border-dashed border-slate-300 hover:border-brand-blue flex flex-col items-center justify-center cursor-pointer text-slate-500 hover:text-brand-blue bg-slate-50/50 hover:bg-brand-blue/5 transition-all">
              <Upload className="w-8 h-8 mb-2 text-slate-400 group-hover:text-brand-blue" />
              <span className="text-sm font-semibold text-ink-800">Click to upload cover image</span>
              <span className="text-xs text-slate-400 mt-1">
                PNG, JPG, WebP • Scales to fit your image naturally (Recommended 1200×675)
              </span>
              <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
            </label>
          )}

          <div className="text-xs text-surface-muted flex items-center justify-between">
            <span>The cover image scales and fits cleanly without unwanted cropping.</span>
            {isUploadingCover && (
              <span className="inline-flex items-center gap-1.5 text-brand-blue font-bold">
                <LoadingSpinner size="sm" /> Uploading cover image...
              </span>
            )}
          </div>
        </div>

        {/* Case Study Sections */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              Project Overview *
            </label>
            <textarea
              rows={4}
              required
              value={formData.overview}
              onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              The Challenge *
            </label>
            <textarea
              rows={3}
              required
              value={formData.challenge}
              onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              The Solution & Architecture *
            </label>
            <textarea
              rows={4}
              required
              value={formData.solution}
              onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              Key Outcomes & Performance Metrics *
            </label>
            <textarea
              rows={3}
              required
              value={formData.outcome}
              onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>

        {/* Gallery Section */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800">
                Project Gallery Images ({formData.images?.length || 0})
              </label>
              <p className="text-xs text-slate-400 mt-0.5">
                Screenshots, architecture diagrams, or workflow captures
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-ink-800 hover:bg-slate-50 cursor-pointer shadow-sm transition-colors">
              <Plus className="w-3.5 h-3.5 text-brand-blue" />
              <span>Add Images</span>
              <input 
                type="file" 
                accept="image/*" 
                multiple
                onChange={handleGalleryUpload} 
                className="hidden" 
              />
            </label>
          </div>

          {isUploadingGallery && (
            <div className="mb-3 flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-brand-blue font-semibold">
              <LoadingSpinner size="sm" />
              <span>Uploading gallery image(s)...</span>
            </div>
          )}

          {formData.images?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {formData.images.map((img, idx) => (
                <div key={idx} className="flex flex-col rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm group">
                  <div className="relative aspect-[16/10] bg-slate-900/5 flex items-center justify-center overflow-hidden">
                    <img 
                      src={img.url} 
                      alt={img.caption || `Screenshot ${idx + 1}`} 
                      className="w-full h-full object-cover" 
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-ink-900/80 hover:bg-rose-600 text-white rounded-lg shadow transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-ink-900/70 text-[10px] font-mono text-white rounded">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="p-2.5 bg-white border-t border-slate-100">
                    <input
                      type="text"
                      placeholder="Optional caption..."
                      value={img.caption || ''}
                      onChange={(e) => handleCaptionChange(idx, e.target.value)}
                      className="w-full px-2 py-1 text-xs rounded border border-slate-200 focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 bg-slate-50/50">
              No gallery screenshots added yet. Click &quot;Add Images&quot; above to attach project screenshots.
            </div>
          )}
        </div>

        {/* Links & Visibility */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              Live Demo URL
            </label>
            <input
              type="url"
              placeholder="https://example.com"
              value={formData.liveUrl}
              onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
              Repository URL
            </label>
            <input
              type="url"
              placeholder="https://github.com/..."
              value={formData.repositoryUrl}
              onChange={(e) => setFormData({ ...formData, repositoryUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>

        {/* Display Order */}
        <div className="max-w-xs pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
            Display Order (lower numbers appear first)
          </label>
          <input
            type="number"
            value={formData.order}
            onChange={(e) => setFormData({ ...formData, order: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
          />
        </div>

        {/* Flags */}
        <div className="flex flex-wrap gap-6 pt-4 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-ink-900">
            <input
              type="checkbox"
              checked={formData.published}
              onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
              className="w-4 h-4 text-brand-blue focus:ring-brand-blue rounded border-slate-300"
            />
            <span>Published (Visible to visitors)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-ink-900">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 text-brand-blue focus:ring-brand-blue rounded border-slate-300"
            />
            <span>Featured on Homepage</span>
          </label>
        </div>

        {/* Action Button */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={createMutation.isPending || updateMutation.isPending}
            className="w-full sm:w-auto font-bold"
          >
            <Save className="w-4 h-4 mr-2" />
            <span>{isNew ? 'Create Case Study' : 'Save Changes'}</span>
          </Button>

          {!isNew && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              to="/admin/projects"
              className="w-full sm:w-auto text-slate-600"
            >
              Back to Projects
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
