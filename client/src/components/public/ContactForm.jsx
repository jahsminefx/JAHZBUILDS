import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { inquiriesService } from '../../services/inquiriesService.js';
import { 
  SERVICE_INTERESTS, 
  BUDGET_RANGES, 
  TIMELINES, 
  CONTACT_METHODS 
} from '@shared/constants.js';

const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().optional().or(z.literal('')),
  businessName: z.string().trim().optional().or(z.literal('')),
  serviceInterest: z.string().min(1, 'Please choose a primary service'),
  budgetRange: z.string().min(1, 'Please select your estimated budget'),
  desiredTimeline: z.string().min(1, 'Please select your desired timeline'),
  message: z.string().trim().min(10, 'Please share some details about your project (at least 10 characters)'),
  preferredContactMethod: z.string().default('Email'),
  company_website_url: z.string().optional().or(z.literal('')) // Honeypot
});

export function ContactForm({ preselectedService = '' }) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [formStartedAt, setFormStartedAt] = useState(Date.now());

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      businessName: '',
      serviceInterest: preselectedService || SERVICE_INTERESTS[0],
      budgetRange: BUDGET_RANGES[0],
      desiredTimeline: TIMELINES[0],
      message: '',
      preferredContactMethod: 'Email',
      company_website_url: ''
    }
  });

  useEffect(() => {
    setFormStartedAt(Date.now());
  }, []);

  const onSubmit = async (values) => {
    setSubmitError(null);
    try {
      await inquiriesService.submitInquiry({
        ...values,
        _formStartedAt: formStartedAt
      });
      setIsSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again or email hello@jahzbuilds.com directly.');
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-12 text-center shadow-card animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold text-ink-900 mb-2">Inquiry Received!</h3>
        <p className="text-surface-muted leading-relaxed max-w-md mx-auto mb-8">
          Thank you for reaching out. I have received your project brief and will review your requirements. Expect a personal response within <strong>24 business hours</strong>.
        </p>
        <Button
          variant="outline"
          size="md"
          onClick={() => {
            setIsSubmitted(false);
            setFormStartedAt(Date.now());
          }}
        >
          Submit another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-10 shadow-card space-y-6">
      {/* Honeypot field (hidden from real users, filled by dumb spam bots) */}
      <div className="opacity-0 absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company_website_url">Do not fill this</label>
        <input
          id="company_website_url"
          type="text"
          tabIndex="-1"
          autoComplete="off"
          {...register('company_website_url')}
        />
      </div>

      {submitError && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Row 1: Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Your Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="Jane Doe"
            className={`w-full px-4 py-3 rounded-lg border text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
              errors.name 
                ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/20' 
                : 'border-slate-300 focus:ring-brand-blue focus:border-brand-blue'
            }`}
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            placeholder="jane@company.com"
            className={`w-full px-4 py-3 rounded-lg border text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
              errors.email 
                ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/20' 
                : 'border-slate-300 focus:ring-brand-blue focus:border-brand-blue'
            }`}
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Row 2: Phone & Business Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Phone / WhatsApp <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue"
            {...register('phone')}
          />
        </div>

        <div>
          <label htmlFor="businessName" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Company / Business Name <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <input
            id="businessName"
            type="text"
            placeholder="Acme Corp"
            className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue"
            {...register('businessName')}
          />
        </div>
      </div>

      {/* Row 3: Service Interest */}
      <div>
        <label htmlFor="serviceInterest" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
          Service Needed <span className="text-rose-500">*</span>
        </label>
        <select
          id="serviceInterest"
          className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-ink-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue"
          {...register('serviceInterest')}
        >
          {SERVICE_INTERESTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Row 4: Budget Range & Desired Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="budgetRange" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Estimated Budget <span className="text-rose-500">*</span>
          </label>
          <select
            id="budgetRange"
            className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-ink-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue"
            {...register('budgetRange')}
          >
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="desiredTimeline" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
            Desired Timeline <span className="text-rose-500">*</span>
          </label>
          <select
            id="desiredTimeline"
            className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-ink-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue"
            {...register('desiredTimeline')}
          >
            {TIMELINES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 5: Preferred Contact Method */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
          Preferred Response Channel
        </label>
        <div className="flex flex-wrap gap-4">
          {CONTACT_METHODS.map((method) => (
            <label key={method} className="inline-flex items-center gap-2 cursor-pointer text-sm text-ink-800">
              <input
                type="radio"
                value={method}
                {...register('preferredContactMethod')}
                className="w-4 h-4 text-brand-blue focus:ring-brand-blue border-slate-300"
              />
              <span>{method}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Row 6: Project Brief */}
      <div>
        <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
          Project Brief / Overview <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder="Tell me about your product, what problem you want solved, target audience, and any reference websites or specifications..."
          className={`w-full px-4 py-3 rounded-lg border text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
            errors.message 
              ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/20' 
              : 'border-slate-300 focus:ring-brand-blue focus:border-brand-blue'
          }`}
          {...register('message')}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-rose-600">{errors.message.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <Button
          type="submit"
          variant="orange"
          size="lg"
          isLoading={isSubmitting}
          className="w-full justify-center shadow-md hover:shadow-lg font-bold"
        >
          <Send className="w-4 h-4 mr-2" />
          Send Project Inquiry
        </Button>
        <p className="text-center text-xs text-surface-muted mt-3">
          Your information is stored securely and never shared with third parties.
        </p>
      </div>
    </form>
  );
}
