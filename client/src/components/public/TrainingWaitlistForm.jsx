import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, CheckCircle2, AlertCircle, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { inquiriesService } from '../../services/inquiriesService.js';
import { TRAINING_LEVELS, TRAINING_SCHEDULES } from '@shared/constants.js';

const waitlistSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name (at least 2 characters)'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().max(30, 'Phone number is too long').optional().or(z.literal('')),
  currentLevel: z.string().min(1, 'Please select your current experience level'),
  schedulePreference: z.string().min(1, 'Please select your schedule preference'),
  message: z.string().trim().min(5, 'Please tell us briefly what you want to build (at least 5 characters)'),
  company_website_url: z.string().optional().or(z.literal('')) // Honeypot
});

export function TrainingWaitlistForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [formStartedAt, setFormStartedAt] = useState(Date.now());

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      currentLevel: TRAINING_LEVELS[0],
      schedulePreference: TRAINING_SCHEDULES[0],
      message: '',
      company_website_url: ''
    }
  });

  const selectedLevel = watch('currentLevel');
  const selectedSchedule = watch('schedulePreference');

  useEffect(() => {
    setFormStartedAt(Date.now());
  }, []);

  const onSubmit = async (values) => {
    setSubmitError(null);
    try {
      await inquiriesService.submitInquiry({
        name: values.name,
        email: values.email,
        phone: values.phone || '',
        businessName: '',
        serviceInterest: 'TRAINING_WAITLIST',
        budgetRange: 'N/A (Waitlist)',
        desiredTimeline: 'First Cohort',
        currentLevel: values.currentLevel,
        schedulePreference: values.schedulePreference,
        source: 'training-page',
        message: values.message,
        preferredContactMethod: values.phone ? 'WhatsApp' : 'Email',
        company_website_url: values.company_website_url || '',
        _formStartedAt: formStartedAt
      });
      setIsSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(
        err.message || 'Something went wrong while submitting. Please try again or reach out to hello@jahzbuilds.com directly.'
      );
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-12 text-center shadow-elevated animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-50/50">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-xs font-bold tracking-wide uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Waitlist Spot Confirmed
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-ink-900 mb-3 tracking-tight">
          You’re on the waitlist for Cohort 1!
        </h3>
        <p className="text-surface-muted leading-relaxed max-w-lg mx-auto mb-8 text-sm sm:text-base">
          Thank you for applying. We’ve sent a confirmation to your email. You will receive first access when cohort dates and enrolment officially open.
        </p>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 max-w-md mx-auto text-left space-y-3 mb-8">
          <div className="flex items-start gap-3 text-xs sm:text-sm text-ink-800">
            <Clock className="w-4 h-4 text-brand-blue flex-shrink-0 mt-0.5" />
            <span><strong>Early access:</strong> Waitlist members receive enrollment access 48 hours before public announcement.</span>
          </div>
          <div className="flex items-start gap-3 text-xs sm:text-sm text-ink-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span><strong>No obligation:</strong> Joining the waitlist secures your priority queue without any financial commitment.</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsSubmitted(false)}
          className="text-xs font-semibold text-brand-blue hover:underline cursor-pointer"
        >
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-10 shadow-elevated space-y-6"
      noValidate
    >
      {submitError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <p className="leading-snug">{submitError}</p>
        </div>
      )}

      {/* Honeypot field (hidden from screen readers & visitors) */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website_url">Do not fill this field</label>
        <input
          id="company_website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('company_website_url')}
        />
      </div>

      {/* Full Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="waitlist-name" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
            Full Name <span className="text-brand-orange">*</span>
          </label>
          <input
            id="waitlist-name"
            type="text"
            placeholder="Ada Lovelace"
            {...register('name')}
            className={`w-full px-4 py-3 rounded-xl border text-sm text-ink-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 transition-all ${
              errors.name
                ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                : 'border-slate-200 focus:border-brand-blue focus:ring-brand-blue/20'
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="waitlist-email" className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-1.5">
            Email Address <span className="text-brand-orange">*</span>
          </label>
          <input
            id="waitlist-email"
            type="email"
            placeholder="ada@example.com"
            {...register('email')}
            className={`w-full px-4 py-3 rounded-xl border text-sm text-ink-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 transition-all ${
              errors.email
                ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                : 'border-slate-200 focus:border-brand-blue focus:ring-brand-blue/20'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Phone / WhatsApp */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="waitlist-phone" className="block text-xs font-bold uppercase tracking-wider text-ink-800">
            WhatsApp / Phone Number
          </label>
          <span className="text-xs text-surface-muted">Optional (for cohort alerts)</span>
        </div>
        <input
          id="waitlist-phone"
          type="tel"
          placeholder="+234 800 000 0000"
          {...register('phone')}
          className={`w-full px-4 py-3 rounded-xl border text-sm text-ink-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 transition-all ${
            errors.phone
              ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
              : 'border-slate-200 focus:border-brand-blue focus:ring-brand-blue/20'
          }`}
        />
        {errors.phone && (
          <p className="mt-1 text-xs text-red-600 font-medium">{errors.phone.message}</p>
        )}
      </div>

      {/* Current Experience Level */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
          Which best describes you? <span className="text-brand-orange">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {TRAINING_LEVELS.map((level) => {
            const isSelected = selectedLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setValue('currentLevel', level, { shouldValidate: true })}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer text-center ${
                  isSelected
                    ? 'border-brand-blue bg-blue-50/70 text-brand-blue shadow-xs ring-1 ring-brand-blue'
                    : 'border-slate-200 text-ink-700 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
        {errors.currentLevel && (
          <p className="mt-1 text-xs text-red-600 font-medium">{errors.currentLevel.message}</p>
        )}
      </div>

      {/* Schedule Preference */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-800 mb-2">
          Preferred Class Schedule <span className="text-brand-orange">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {TRAINING_SCHEDULES.map((schedule) => {
            const isSelected = selectedSchedule === schedule;
            return (
              <button
                key={schedule}
                type="button"
                onClick={() => setValue('schedulePreference', schedule, { shouldValidate: true })}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer text-center ${
                  isSelected
                    ? 'border-brand-blue bg-blue-50/70 text-brand-blue shadow-xs ring-1 ring-brand-blue'
                    : 'border-slate-200 text-ink-700 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {schedule}
              </button>
            );
          })}
        </div>
        {errors.schedulePreference && (
          <p className="mt-1 text-xs text-red-600 font-medium">{errors.schedulePreference.message}</p>
        )}
      </div>

      {/* What do you want to build? */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="waitlist-message" className="block text-xs font-bold uppercase tracking-wider text-ink-800">
            What do you want to build or achieve? <span className="text-brand-orange">*</span>
          </label>
          <span className="text-xs text-surface-muted">Min. 5 characters</span>
        </div>
        <textarea
          id="waitlist-message"
          rows={3}
          placeholder="e.g. I want to build a portfolio for my design work and understand how to build web apps with AI assistance without breaking when errors happen."
          {...register('message')}
          className={`w-full px-4 py-3 rounded-xl border text-sm text-ink-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 transition-all resize-y ${
            errors.message
              ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
              : 'border-slate-200 focus:border-brand-blue focus:ring-brand-blue/20'
          }`}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600 font-medium">{errors.message.message}</p>
        )}
      </div>

      {/* Submit button & disclaimer */}
      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full justify-center group font-bold tracking-wide"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            'Reserving your spot...'
          ) : (
            <>
              Join the Cohort 1 Waitlist
              <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </Button>
        <p className="mt-3 text-center text-xs text-surface-muted">
          No payment is required today. You will receive first notification when cohort dates are finalized.
        </p>
      </div>
    </form>
  );
}
