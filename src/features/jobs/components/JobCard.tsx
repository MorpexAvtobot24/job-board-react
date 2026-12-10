import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import type { Job } from '../types/job'
import { jobKeys } from '../hooks/useJobsQuery'
import { useJobBoardStore } from '../../applications/state/useJobBoardStore'

export function JobCard({ job }: { job: Job }) {
  const queryClient = useQueryClient()
  const saved = useJobBoardStore((state) => state.savedJobIds.includes(job.id))
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob)
  const date = new Date(job.publicationDate)
  const published = Number.isNaN(date.getTime()) ? 'Нещодавно' : new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium' }).format(date)

  return (
    <article className="job-card card h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start gap-3 mb-3">
          {job.companyLogo
            ? <img className="company-logo" src={job.companyLogo} alt={`${job.companyName} — логотип`} loading="lazy" />
            : <div className="company-logo company-logo-placeholder" aria-hidden="true">{job.companyName.slice(0, 1).toUpperCase()}</div>}
          <div className="min-w-0">
            <h2 className="h5 card-title mb-1">{job.title}</h2>
            <p className="text-secondary mb-0">{job.companyName}</p>
          </div>
          <button
            className={`save-button ms-auto${saved ? ' is-saved' : ''}`}
            type="button"
            aria-label={saved ? 'Видалити зі збережених' : 'Зберегти вакансію'}
            aria-pressed={saved}
            onClick={() => toggleSavedJob(job.id)}
          >
            {saved ? '★' : '☆'}
          </button>
        </div>
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge text-bg-primary-subtle">{job.category}</span>
          <span className="badge text-bg-secondary-subtle">{job.jobType}</span>
        </div>
        <div className="job-meta mb-3">
          <span>⌖ {job.location}</span>
          {job.salary && <span>＄ {job.salary}</span>}
          <span>Опубліковано {published}</span>
        </div>
        <Link
          className="btn btn-outline-primary mt-auto align-self-start"
          to={`/jobs/${encodeURIComponent(job.id)}`}
          onMouseEnter={() => void queryClient.prefetchQuery({ queryKey: jobKeys.details(job.id), queryFn: async () => job })}
          onFocus={() => void queryClient.prefetchQuery({ queryKey: jobKeys.details(job.id), queryFn: async () => job })}
        >
          Детальніше <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}
