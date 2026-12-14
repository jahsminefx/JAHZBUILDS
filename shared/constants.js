/**
 * JahzBuilds Shared Constants & Enums
 */

export const INQUIRY_STATUSES = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  QUALIFIED: 'QUALIFIED',
  WON: 'WON',
  CLOSED: 'CLOSED',
  ARCHIVED: 'ARCHIVED'
};

export const INQUIRY_STATUS_LIST = Object.values(INQUIRY_STATUSES);

export const SERVICE_INTERESTS = [
  'Full MVP Build (Web App)',
  'Modern Business Website & CMS',
  'API & Backend Architecture',
  'Full-Stack Performance & Refactoring',
  'Technical Discovery & Advisory',
  'TRAINING_WAITLIST'
];

export const TRAINING_LEVELS = [
  'Student',
  'Beginner',
  'Entrepreneur',
  'Other'
];

export const TRAINING_SCHEDULES = [
  'Weekday evenings',
  'Weekend mornings',
  'Either'
];

export const BUDGET_RANGES = [
  '$2,500 – $5,000',
  '$5,000 – $10,000',
  '$10,000 – $20,000',
  '$20,000+'
];

export const TIMELINES = [
  'Within 2-4 weeks',
  '1-2 months',
  '3+ months',
  'Flexible / Planning stage'
];

export const CONTACT_METHODS = [
  'Email',
  'WhatsApp',
  'Video Call (Google Meet)'
];

export const DESIGN_TOKENS = {
  colors: {
    inkNavy: '#0F172A',       // slate-900
    primaryBlue: '#2563EB',   // blue-600
    skyBlue: '#38BDF8',       // sky-400
    orangeAccent: '#F97316',  // orange-500
    lightBg: '#F8FAFC',       // slate-50
    supportingGrey: '#64748B' // slate-500
  }
};
