import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobRepository } from '../api/jobRepository'
import type { Job, NewJobInput } from '../types/job'

export const jobKeys = {
  all: ['jobs'] as const,
  lists: ['jobs', 'list'] as const,
  list: (filters: { search?: string; category?: string }) => ['jobs', 'list', filters] as const,
  details: (id: string) => ['jobs', 'detail', id] as const,
  categories: ['job-categories'] as const,
}

export function useJobs(filters: { search?: string; category?: string }) {
  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => jobRepository.getJobs(filters),
  })
}

export function useJobCategories() {
  return useQuery({ queryKey: jobKeys.categories, queryFn: jobRepository.getCategories, staleTime: 60 * 60 * 1000 })
}

export function useJobDetails(id: string) {
  return useQuery({
    queryKey: jobKeys.details(id),
    queryFn: () => jobRepository.getJobById(id),
    enabled: Boolean(id),
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: NewJobInput) => jobRepository.createJob(data),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: jobKeys.lists })
      const snapshots = queryClient.getQueriesData<Job[]>({ queryKey: jobKeys.lists })
      const temporaryJob: Job = {
        ...data,
        id: `pending-${Date.now()}`,
        companyLogo: data.companyLogo ?? null,
        url: '',
        isLocal: true,
      }
      snapshots.forEach(([key, jobs]) => {
        if (jobs && (key[1] !== 'list' || listMatches(temporaryJob, key[2] as { search?: string; category?: string }))) {
          queryClient.setQueryData<Job[]>(key, [temporaryJob, ...jobs])
        }
      })
      return { snapshots, temporaryId: temporaryJob.id }
    },
    onError: (_error, _data, context) => {
      context?.snapshots.forEach(([key, jobs]) => queryClient.setQueryData(key, jobs))
    },
    onSuccess: (job, _data, context) => {
      context?.snapshots.forEach(([key, jobs]) => {
        const filters = key[1] === 'list' ? key[2] as { search?: string; category?: string } : undefined
        const cachedJobs = (jobs ?? []).filter((item) => item.id !== context.temporaryId)
        queryClient.setQueryData<Job[]>(key, filters && !listMatches(job, filters) ? cachedJobs : [job, ...cachedJobs])
      })
      queryClient.setQueryData(jobKeys.details(job.id), job)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: jobKeys.lists }),
  })
}

export function useDeleteJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => jobRepository.deleteJob(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: jobKeys.lists })
      const snapshots = queryClient.getQueriesData<Job[]>({ queryKey: jobKeys.lists })
      snapshots.forEach(([key, jobs]) => {
        if (jobs) queryClient.setQueryData(key, jobs.filter((job) => job.id !== id))
      })
      const detail = queryClient.getQueryData<Job | null>(jobKeys.details(id))
      queryClient.setQueryData(jobKeys.details(id), null)
      return { snapshots, detail, id }
    },
    onError: (_error, _id, context) => {
      context?.snapshots.forEach(([key, jobs]) => queryClient.setQueryData(key, jobs))
      if (context) queryClient.setQueryData(jobKeys.details(context.id), context.detail)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: jobKeys.lists }),
  })
}

function listMatches(job: Job, filters: { search?: string; category?: string }): boolean {
  const search = filters.search?.toLocaleLowerCase()
  const category = filters.category?.replace(/[-_]/g, ' ').toLocaleLowerCase()
  return (!search || `${job.title} ${job.companyName} ${job.category}`.toLocaleLowerCase().includes(search))
    && (!category || job.category.replace(/[-_]/g, ' ').toLocaleLowerCase() === category)
}
