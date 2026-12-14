import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsService } from '../services/projectsService.js';

export function usePublicProjects(filters = {}) {
  return useQuery({
    queryKey: ['projects', 'public', filters],
    queryFn: () => projectsService.getPublicProjects(filters),
    staleTime: 1000 * 60 * 5 // 5 minutes
  });
}

export function useFeaturedProjects() {
  return useQuery({
    queryKey: ['projects', 'featured'],
    queryFn: () => projectsService.getFeaturedProjects(),
    staleTime: 1000 * 60 * 5
  });
}

export function useProjectDetail(slug) {
  return useQuery({
    queryKey: ['project', slug],
    queryFn: () => projectsService.getProjectBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5
  });
}

export function useAdminProjects() {
  return useQuery({
    queryKey: ['projects', 'admin'],
    queryFn: () => projectsService.getAdminProjects(),
    staleTime: 1000 * 30 // 30 seconds
  });
}

export function useAdminProjectDetail(id) {
  return useQuery({
    queryKey: ['projects', 'admin', id],
    queryFn: () => projectsService.getAdminProjectById(id),
    enabled: !!id
  });
}

export function useProjectMutations() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => projectsService.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => projectsService.updateProject(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', 'admin', variables.id] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => projectsService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  return { createMutation, updateMutation, deleteMutation };
}
