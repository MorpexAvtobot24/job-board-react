import { Link } from 'react-router-dom'
import { useJobBoardStore } from '../features/applications/state/useJobBoardStore'
import { JobCard } from '../features/jobs/components/JobCard'
import { useJobs } from '../features/jobs/hooks/useJobsQuery'
import { EmptyState } from '../shared/ui/EmptyState'
import { ErrorState } from '../shared/ui/ErrorState'
import { Loader } from '../shared/ui/Loader'

export function SavedJobsPage() {
  const savedIds = useJobBoardStore((state) => state.savedJobIds)
  const query = useJobs({})

  if (query.isPending) return <Loader label="Завантажуємо збережені вакансії..." />
  if (query.isError) return <ErrorState message="Не вдалося завантажити збережені вакансії." onRetry={() => void query.refetch()} />

  const savedJobs = (query.data ?? []).filter((job) => savedIds.includes(job.id))

  return (
    <section className="content-page">
      <div className="section-heading">
        <span className="eyebrow">ТВОЇ МОЖЛИВОСТІ</span>
        <h1 className="h2">Збережені вакансії</h1>
        <p className="text-secondary">Повернись до вакансій, які тебе зацікавили.</p>
      </div>
      {savedJobs.length === 0 ? (
        <div className="card empty-card">
          <EmptyState title="Поки що нічого не збережено" description="Натисни ☆ у картці вакансії, щоб зберегти її тут." />
          <Link className="btn btn-primary" to="/jobs">Переглянути вакансії</Link>
        </div>
      ) : (
        <div className="row g-3">
          {savedJobs.map((job) => <div className="col-12 col-md-6 col-xl-4" key={job.id}><JobCard job={job} /></div>)}
        </div>
      )}
    </section>
  )
}
