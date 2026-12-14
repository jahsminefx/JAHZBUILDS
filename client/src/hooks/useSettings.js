import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesService } from '../services/servicesService.js';
import { testimonialsService } from '../services/testimonialsService.js';
import { settingsService } from '../services/settingsService.js';

export function usePublicServices() {
  return useQuery({
    queryKey: ['services', 'public'],
    queryFn: () => servicesService.getPublicServices(),
    staleTime: 1000 * 60 * 10
  });
}

export function useAdminServices() {
  return useQuery({
    queryKey: ['services', 'admin'],
    queryFn: () => servicesService.getAdminServices(),
    staleTime: 1000 * 30
  });
}

export function usePublicTestimonials() {
  return useQuery({
    queryKey: ['testimonials', 'public'],
    queryFn: () => testimonialsService.getPublicTestimonials(),
    staleTime: 1000 * 60 * 10
  });
}

export function useAdminTestimonials() {
  return useQuery({
    queryKey: ['testimonials', 'admin'],
    queryFn: () => testimonialsService.getAdminTestimonials(),
    staleTime: 1000 * 30
  });
}

export function useSiteSettings() {
  return useQuery({
    queryKey: ['site-settings'],
    queryFn: () => settingsService.getSettings(),
    staleTime: 1000 * 60 * 10
  });
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => settingsService.getDashboardSummary(),
    refetchInterval: 1000 * 60 // Refresh every minute
  });
}
