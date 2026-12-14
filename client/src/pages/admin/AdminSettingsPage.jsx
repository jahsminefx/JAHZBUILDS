import React, { useState, useEffect } from 'react';
import { Save, Check, Globe, Upload, Trash2, Camera, User } from 'lucide-react';
import { IoLogoGithub, IoLogoLinkedin, IoLogoTwitter, IoLogoWhatsapp } from 'react-icons/io5';
import { useSiteSettings } from '../../hooks/useSettings.js';
import { settingsService } from '../../services/settingsService.js';
import { uploadService } from '../../services/uploadService.js';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Button } from '../../components/common/Button.jsx';

export function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useSiteSettings();
  const [successMsg, setSuccessMsg] = useState(false);
  const [isUploadingPortrait, setIsUploadingPortrait] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const [formData, setFormData] = useState({
    hero_headline: '',
    hero_subheadline: '',
    contact_email: '',
    whatsapp: '',
    linkedin_url: '',
    github_url: '',
    twitter_url: '',
    availability_status: '',
    about_portrait_url: '',
    about_portrait_id: '',
    about_portrait_position: 'center'
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        hero_headline: settings.hero_headline || '',
        hero_subheadline: settings.hero_subheadline || '',
        contact_email: settings.contact_email || '',
        whatsapp: settings.whatsapp || '',
        linkedin_url: settings.linkedin_url || '',
        github_url: settings.github_url || '',
        twitter_url: settings.twitter_url || '',
        availability_status: settings.availability_status || '',
        about_portrait_url: settings.about_portrait_url || '',
        about_portrait_id: settings.about_portrait_id || '',
        about_portrait_position: settings.about_portrait_position || 'center'
      });
    }
  }, [settings]);

  const handlePortraitUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPortrait(true);
    setUploadError(null);
    try {
      const result = await uploadService.uploadImage(file, 'jahzbuilds/portrait');
      setFormData(prev => ({
        ...prev,
        about_portrait_url: result.url,
        about_portrait_id: result.publicId
      }));
    } catch (err) {
      setUploadError(err.message || 'Failed to upload portrait photo');
    } finally {
      setIsUploadingPortrait(false);
    }
  };

  const handleRemovePortrait = async () => {
    if (formData.about_portrait_id) {
      try {
        await uploadService.deleteAsset(formData.about_portrait_id);
      } catch (e) {
        // ignore
      }
    }
    setFormData(prev => ({
      ...prev,
      about_portrait_url: '',
      about_portrait_id: ''
    }));
  };

  const updateMutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    }
  });

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Site Settings</h1>
        <p className="text-sm text-surface-muted">
          Configure global copy, contact details, and social links across the platform.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Homepage Hero Copy */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Homepage Hero Copy
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={formData.hero_headline}
              onChange={(e) => setFormData({ ...formData, hero_headline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              Hero Subheadline
            </label>
            <textarea
              rows={2}
              value={formData.hero_subheadline}
              onChange={(e) => setFormData({ ...formData, hero_subheadline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              Availability Badge Text
            </label>
            <input
              type="text"
              placeholder="e.g. Available for select client projects"
              value={formData.availability_status}
              onChange={(e) => setFormData({ ...formData, availability_status: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>

        {/* About Page & Engineer Portrait */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              About Page & Engineer Portrait
            </h3>
            <p className="text-xs text-surface-muted mt-0.5">
              Upload your official professional portrait for the About page hero section.
            </p>
          </div>

          {uploadError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {uploadError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-start gap-6">
            {formData.about_portrait_url ? (
              <div className="relative w-44 aspect-[4/5] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-md bg-slate-900/5 group flex-shrink-0">
                <img
                  src={formData.about_portrait_url}
                  alt="Jahsmine Aninta"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: formData.about_portrait_position || 'center' }}
                />
                <button
                  type="button"
                  onClick={handleRemovePortrait}
                  className="absolute top-2 right-2 p-1.5 bg-ink-900/80 hover:bg-rose-600 text-white rounded-lg shadow-sm transition-colors"
                  title="Remove portrait"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="w-44 aspect-[4/5] rounded-2xl border-2 border-dashed border-slate-300 hover:border-brand-blue bg-slate-50 hover:bg-brand-blue/5 flex flex-col items-center justify-center cursor-pointer text-slate-500 hover:text-brand-blue transition-all flex-shrink-0 p-4 text-center group">
                <Camera className="w-8 h-8 mb-2 text-slate-400 group-hover:text-brand-blue transition-colors" />
                <span className="text-xs font-bold text-ink-900">Upload Portrait</span>
                <span className="text-[10px] text-slate-400 mt-1">
                  JPG, PNG, WebP up to 10MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePortraitUpload}
                  className="hidden"
                />
              </label>
            )}

            <div className="flex-1 space-y-4">
              {formData.about_portrait_url && (
                <div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-ink-800 hover:bg-slate-50 cursor-pointer shadow-xs transition-colors mb-3">
                    <Upload className="w-3.5 h-3.5 text-brand-blue" />
                    <span>Change Portrait Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePortraitUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
                  Portrait Crop Focus
                </label>
                <div className="flex items-center gap-2">
                  {['top', 'center', 'bottom'].map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setFormData({ ...formData, about_portrait_position: pos })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                        formData.about_portrait_position === pos
                          ? 'bg-brand-blue text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-surface-muted mt-1.5">
                  Adjust vertical crop focus so your face remains centered across all screens.
                </p>
              </div>

              {isUploadingPortrait && (
                <div className="flex items-center gap-2 text-xs text-brand-blue font-bold">
                  <LoadingSpinner size="sm" />
                  <span>Uploading portrait photo...</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact & Social Links */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Contact & Social Profiles
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
                <IoLogoWhatsapp className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp Phone</span>
              </label>
              <input
                type="text"
                placeholder="+234..."
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              <IoLogoLinkedin className="w-4 h-4 text-sky-600" />
              <span>LinkedIn Profile URL</span>
            </label>
            <input
              type="url"
              value={formData.linkedin_url}
              onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              <IoLogoGithub className="w-4 h-4 text-ink-900" />
              <span>GitHub Profile URL</span>
            </label>
            <input
              type="url"
              value={formData.github_url}
              onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-800 mb-1">
              <IoLogoTwitter className="w-4 h-4 text-sky-500" />
              <span>X (Twitter) Profile URL</span>
            </label>
            <input
              type="url"
              value={formData.twitter_url}
              onChange={(e) => setFormData({ ...formData, twitter_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>

        {/* Action */}
        <div className="pt-6 border-t border-slate-200 flex items-center gap-4">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={updateMutation.isPending}
            className="font-bold"
          >
            <Save className="w-4 h-4 mr-2" />
            <span>Save Settings</span>
          </Button>
          {successMsg && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              <Check className="w-4 h-4" />
              <span>Saved site configuration</span>
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
