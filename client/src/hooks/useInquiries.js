import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inquiriesService } from '../services/inquiriesService.js';

export function useInquiries(filters = {}) {
  return useQuery({
    queryKey: ['inquiries', filters],
    queryFn: () => inquiriesService.getInquiries(filters),
    staleTime: 1000 * 15 // 15 seconds
  });
}

export function useInquiryDetail(id) {
  return useQuery({
    queryKey: ['inquiry', id],
    queryFn: () => inquiriesService.getInquiryById(id),
    enabled: !!id
  });
}

export function useInquiryMutations() {
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => inquiriesService.updateInquiry(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['inquiries'] });
      queryClient.invalidateQueries({ queryKey: ['inquiry', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => inquiriesService.deleteInquiry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inquiries'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    }
  });

  return { updateMutation, deleteMutation };
}
