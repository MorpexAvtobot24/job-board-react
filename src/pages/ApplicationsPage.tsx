import { Link } from 'react-router-dom'
import { useJobBoardStore } from '../features/applications/state/useJobBoardStore'
import { EmptyState } from '../shared/ui/EmptyState'

const statuses = [
  { value: 'applied', label: 'Відправлено' },
  { value: 'interview', label: 'Співбесіда' },
  { value: 'offer', label: 'Офер' },
  { value: 'rejected', label: 'Відмова' },
] as const

export function ApplicationsPage() {
  const applications = useJobBoardStore((state) => state.applications)
  const updateStatus = useJobBoardStore((state) => state.updateApplicationStatus)
  const removeApplication = useJobBoardStore((state) => state.removeApplication)

  return (
    <section className="content-page">
      <div className="section-heading">
        <span className="eyebrow">ТВІЙ ПРОГРЕС</span>
        <h1 className="h2">Мої відгуки</h1>
        <p className="text-secondary">Відстежуй статус кожної поданої заявки.</p>
      </div>
      {applications.length === 0 ? (
        <div className="card empty-card">
          <EmptyState title="Тут з’являться твої відгуки" description="Знайди вакансію, що тобі до душі, та надішли заявку." />
          <Link className="btn btn-primary" to="/jobs">Знайти вакансію</Link>
        </div>
      ) : (
        <div className="application-list">
          {applications.map((application) => (
            <article className="application-card card" key={application.id}>
              <div className="card-body d-flex flex-column flex-md-row align-items-md-center gap-3">
                <div className="flex-grow-1">
                  <Link className="application-title" to={`/jobs/${encodeURIComponent(application.jobId)}`}>{application.jobTitle}</Link>
                  <p className="text-secondary mb-1">{application.companyName}</p>
                  <small className="text-secondary">Подано {new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium' }).format(new Date(application.appliedAt))}</small>
                </div>
                <label className="application-status-label">
                  <span className="form-label mb-1">Статус</span>
                  <select
                    className="form-select"
                    value={application.status}
                    onChange={(event) => updateStatus(application.id, event.target.value as typeof application.status)}
                    aria-label={`Статус заявки: ${application.jobTitle}`}
                  >
                    {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                  </select>
                </label>
                <button className="btn btn-outline-danger" onClick={() => removeApplication(application.id)} type="button">Скасувати відгук</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
