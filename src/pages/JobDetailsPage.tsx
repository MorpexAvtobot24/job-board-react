import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApplyJobForm } from '../features/applications/components/ApplyJobForm'
import { useJobBoardStore } from '../features/applications/state/useJobBoardStore'
import { useDeleteJob, useJobDetails } from '../features/jobs/hooks/useJobsQuery'
import { EmptyState } from '../shared/ui/EmptyState'
import { ErrorState } from '../shared/ui/ErrorState'
import { Loader } from '../shared/ui/Loader'

export function JobDetailsPage() {
  const { jobId = '' } = useParams()
  const navigate = useNavigate()
  const [deleteError, setDeleteError] = useState(false)
  const query = useJobDetails(jobId)
  const deleteJob = useDeleteJob()
  const saved = useJobBoardStore((state) => state.savedJobIds.includes(jobId))
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob)
  const application = useJobBoardStore((state) => state.applications.find((item) => item.jobId === jobId))

  if (query.isPending) return <Loader label="Завантажуємо опис вакансії..." />
  if (query.isError) return <ErrorState message="Не вдалося завантажити вакансію." onRetry={() => void query.refetch()} />
  if (!query.data) return <EmptyState title="Вакансію не знайдено" description="Можливо, її вже видалили або посилання застаріло." />

  const job = query.data
  const description = toSafeText(job.description)
  const remove = async () => {
    setDeleteError(false)
    try {
      await deleteJob.mutateAsync(job.id)
      navigate('/jobs', { state: { notice: 'Власну вакансію успішно видалено.' } })
    } catch {
      setDeleteError(true)
    }
  }

  return (
    <div className="details-page">
      <Link to="/jobs" className="back-link">← Назад до вакансій</Link>
      <article className="details-card card">
        <div className="details-topline">
          {job.companyLogo
            ? <img className="company-logo company-logo-large" src={job.companyLogo} alt={`${job.companyName} — логотип`} />
            : <div className="company-logo company-logo-placeholder company-logo-large" aria-hidden="true">{job.companyName.slice(0, 1).toUpperCase()}</div>}
          <div className="flex-grow-1">
            <div className="d-flex flex-wrap gap-2 mb-2"><span className="badge text-bg-primary-subtle">{job.category}</span><span className="badge text-bg-secondary-subtle">{job.jobType}</span></div>
            <h1 className="h2 mb-1">{job.title}</h1>
            <p className="text-secondary mb-0">{job.companyName} · {job.location}</p>
          </div>
          <button className={`save-button save-button-large${saved ? ' is-saved' : ''}`} type="button" onClick={() => toggleSavedJob(job.id)} aria-pressed={saved}>
            {saved ? '★ Збережено' : '☆ Зберегти'}
          </button>
        </div>
        <div className="job-detail-facts">
          <div><span>Локація</span><strong>{job.location}</strong></div>
          <div><span>Зайнятість</span><strong>{job.jobType}</strong></div>
          <div><span>Зарплата</span><strong>{job.salary || 'За домовленістю'}</strong></div>
          <div><span>Опубліковано</span><strong>{formatDate(job.publicationDate)}</strong></div>
        </div>
        <div className="job-description">
          <h2 className="h4 mb-3">Про вакансію</h2>
          <p>{description || 'Детальний опис не надано.'}</p>
        </div>
        {job.isLocal ? (
          <div className="details-actions">
            {deleteError && <div className="alert alert-danger w-100 mb-0" role="alert">Не вдалося видалити вакансію. Спробуйте ще раз.</div>}
            <button className="btn btn-outline-danger" onClick={() => void remove()} disabled={deleteJob.isPending} type="button">
              {deleteJob.isPending ? 'Видаляємо...' : 'Видалити власну вакансію'}
            </button>
          </div>
        ) : (
          application ? (
            <div className="alert alert-success mt-4 mb-0" role="status">
              Ви вже відгукнулися на цю вакансію. Поточний статус: <strong>{statusLabel(application.status)}</strong>.
              <Link className="alert-link ms-2" to="/applications">Перейти до відгуків</Link>
            </div>
          ) : <ApplyJobForm job={job} />
        )}
      </article>
    </div>
  )
}

function toSafeText(html: string): string {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  parsed.querySelectorAll('script, style, iframe, object').forEach((element) => element.remove())
  return parsed.body.textContent?.replace(/\n{3,}/g, '\n\n').trim() ?? ''
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Нещодавно' : new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long' }).format(date)
}

function statusLabel(status: string): string {
  return ({ applied: 'Відправлено', interview: 'Співбесіда', offer: 'Офер', rejected: 'Відмова' })[status] ?? status
}
