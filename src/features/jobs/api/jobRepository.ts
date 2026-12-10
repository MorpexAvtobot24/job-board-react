import { request } from '../../../shared/api/httpClient'
import type { Job, JobCategory, NewJobInput, RemotiveJobDto } from '../types/job'

type JobsResponse = { jobs: RemotiveJobDto[] }
type CategoriesResponse = { jobs: Array<{ id: number; slug: string; name: string }> }

const LOCAL_JOBS_KEY = 'job-board-local-jobs'
const DELETED_JOBS_KEY = 'job-board-deleted-jobs'

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function mapJob(dto: RemotiveJobDto): Job {
  return {
    id: String(dto.id),
    title: dto.title,
    companyName: dto.company_name,
    companyLogo: dto.company_logo,
    category: dto.category,
    jobType: dto.job_type,
    location: dto.candidate_required_location || 'Віддалено',
    salary: dto.salary || null,
    publicationDate: dto.publication_date,
    description: dto.description,
    url: dto.url,
  }
}

function matchesFilters(job: Job, search?: string, category?: string): boolean {
  const normalizedSearch = search?.trim().toLocaleLowerCase()
  const matchesSearch = !normalizedSearch || `${job.title} ${job.companyName} ${job.category}`.toLocaleLowerCase().includes(normalizedSearch)
  const normalizeCategory = (value: string) => value.replace(/[-_]/g, ' ').toLocaleLowerCase()
  const matchesCategory = !category || normalizeCategory(job.category) === normalizeCategory(category)
  return matchesSearch && matchesCategory
}

export const jobRepository = {
  async getJobs({ search, category }: { search?: string; category?: string } = {}): Promise<Job[]> {
    const params = new URLSearchParams()
    if (search?.trim()) params.set('search', search.trim())
    if (category) params.set('category', category)
    const query = params.size ? `?${params.toString()}` : ''
    const response = await request<JobsResponse>(`/remote-jobs${query}`)
    const hiddenIds = new Set(readStorage<string[]>(DELETED_JOBS_KEY, []))
    const localJobs = readStorage<Job[]>(LOCAL_JOBS_KEY, [])
    const allJobs = [...localJobs, ...response.jobs.map(mapJob)]
    return allJobs.filter((job) => !hiddenIds.has(job.id) && matchesFilters(job, search, category))
  },

  async getCategories(): Promise<JobCategory[]> {
    const response = await request<CategoriesResponse>('/remote-jobs/categories')
    return response.jobs.map((category) => ({ slug: category.slug, name: category.name }))
  },

  async getJobById(id: string): Promise<Job | null> {
    const localJob = readStorage<Job[]>(LOCAL_JOBS_KEY, []).find((job) => job.id === id)
    if (localJob) return localJob
    if (id.startsWith('local-')) return null
    if (readStorage<string[]>(DELETED_JOBS_KEY, []).includes(id)) return null
    const response = await request<{ job: RemotiveJobDto }>(`/remote-jobs/${encodeURIComponent(id)}`)
    return response.job ? mapJob(response.job) : null
  },

  async createJob(data: NewJobInput): Promise<Job> {
    await Promise.resolve()
    const job: Job = {
      ...data,
      id: `local-${crypto.randomUUID()}`,
      companyLogo: data.companyLogo ?? null,
      url: '',
      isLocal: true,
    }
    const jobs = readStorage<Job[]>(LOCAL_JOBS_KEY, [])
    localStorage.setItem(LOCAL_JOBS_KEY, JSON.stringify([job, ...jobs]))
    return job
  },

  async deleteJob(id: string): Promise<void> {
    await Promise.resolve()
    const jobs = readStorage<Job[]>(LOCAL_JOBS_KEY, [])
    localStorage.setItem(LOCAL_JOBS_KEY, JSON.stringify(jobs.filter((job) => job.id !== id)))
    if (!id.startsWith('local-')) {
      const deleted = readStorage<string[]>(DELETED_JOBS_KEY, [])
      localStorage.setItem(DELETED_JOBS_KEY, JSON.stringify([...new Set([...deleted, id])]))
    }
  },
}
