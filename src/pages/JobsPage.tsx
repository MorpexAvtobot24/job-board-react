import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorState } from '../shared/ui/ErrorState'
import { EmptyState } from '../shared/ui/EmptyState'
import { Loader } from '../shared/ui/Loader'
import { Pagination } from '../shared/ui/Pagination'
import { JobCard } from '../features/jobs/components/JobCard'
import { JobFormDialog } from '../features/jobs/components/JobFormDialog'
import { useJobCategories, useJobs } from '../features/jobs/hooks/useJobsQuery'
import type { Job } from '../features/jobs/types/job'

const PAGE_SIZE = 9

export function JobsPage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [showDialog, setShowDialog] = useState(false)
  const notice = (location.state as { notice?: string } | null)?.notice
  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const sort = params.get('sort') ?? 'date-desc'
  const type = params.get('type') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filters = useMemo(() => ({ search, category }), [search, category])
  const jobsQuery = useJobs(filters)
  const categoriesQuery = useJobCategories()

  const updateParams = (updates: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(params)
    Object.entries(updates).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key))
    if (resetPage && !('page' in updates)) next.delete('page')
    setParams(next)
  }

  const jobs = useMemo(() => {
    const result = (jobsQuery.data ?? []).filter((job) => !type || job.jobType.toLocaleLowerCase().replace(/[\s_]/g, '-') === type)
    return result.sort((a, b) => sortJobs(a, b, sort))
  }, [jobsQuery.data, sort, type])
  const categories = useMemo(() => {
    if (categoriesQuery.data) return categoriesQuery.data
    const uniqueCategories = new Map<string, { slug: string; name: string }>()
    for (const job of jobsQuery.data ?? []) {
      const name = job.category.trim()
      if (!name) continue
      const key = name.toLocaleLowerCase()
      if (!uniqueCategories.has(key)) {
        uniqueCategories.set(key, {
          slug: name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          name,
        })
      }
    }
    return [...uniqueCategories.values()].sort((a, b) => a.name.localeCompare(b.name, 'uk'))
  }, [categoriesQuery.data, jobsQuery.data])
  const totalPages = Math.max(1, Math.ceil(jobs.length / PAGE_SIZE))
  const visibleJobs = jobs.slice((Math.min(page, totalPages) - 1) * PAGE_SIZE, Math.min(page, totalPages) * PAGE_SIZE)

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">ЗРОБИ НАСТУПНИЙ КРОК</span>
          <h1>Робота, яка <span>працює на тебе.</span></h1>
          <p>Знаходь віддалені вакансії від компаній з усього світу та будуй кар’єру на власних умовах.</p>
        </div>
        <div className="hero-decoration" aria-hidden="true"><span>✦</span><span>↗</span><span>✳</span></div>
      </section>

      <section className="catalog-section" aria-labelledby="catalog-heading">
        {notice && (
          <div className="alert alert-success alert-dismissible fade show" role="status">
            {notice}
            <button
              className="btn-close"
              type="button"
              aria-label="Закрити сповіщення"
              onClick={() => navigate(`${location.pathname}${location.search}`, { replace: true, state: null })}
            />
          </div>
        )}
        <div className="section-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
          <div>
            <span className="eyebrow">МОЖЛИВОСТІ ДЛЯ ТЕБЕ</span>
            <h2 className="h2 mb-1" id="catalog-heading">Відкриті вакансії</h2>
            <p className="text-secondary mb-0">{jobsQuery.data ? `${jobs.length} пропозицій` : 'Актуальні віддалені позиції'}</p>
          </div>
          <button className="btn btn-primary" type="button" onClick={() => setShowDialog(true)}>＋ Додати вакансію</button>
        </div>

        <div className="filter-bar row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <label className="visually-hidden" htmlFor="job-search">Пошук вакансій</label>
            <div className="search-input"><span aria-hidden="true">⌕</span><input id="job-search" className="form-control" placeholder="Посада, компанія або навичка" value={search} onChange={(event) => updateParams({ search: event.target.value })} /></div>
          </div>
          <div className="col-12 col-sm-6 col-md-3">
            <label className="visually-hidden" htmlFor="job-category">Категорія</label>
            <select id="job-category" className="form-select" value={category} onChange={(event) => updateParams({ category: event.target.value })}>
              <option value="">Усі категорії</option>
              {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </div>
          <div className="col-12 col-sm-6 col-md-2">
            <label className="visually-hidden" htmlFor="job-type">Тип зайнятості</label>
            <select id="job-type" className="form-select" value={type} onChange={(event) => updateParams({ type: event.target.value })}>
              <option value="">Будь-який тип</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>
          <div className="col-12 col-md-2">
            <label className="visually-hidden" htmlFor="job-sort">Сортування</label>
            <select id="job-sort" className="form-select" value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
              <option value="date-desc">Спочатку нові</option>
              <option value="date-asc">Спочатку старі</option>
              <option value="title-asc">Назва А–Я</option>
              <option value="title-desc">Назва Я–А</option>
            </select>
          </div>
        </div>

        {jobsQuery.isPending ? <Loader label="Шукаємо вакансії..." /> : jobsQuery.isError ? (
          <ErrorState message="Не вдалося завантажити вакансії. Перевірте з’єднання та спробуйте ще раз." onRetry={() => void jobsQuery.refetch()} />
        ) : jobs.length === 0 ? (
          <EmptyState title="Вакансій не знайдено" description="Змініть параметри пошуку або додайте власну вакансію." />
        ) : (
          <>
            <div className="row g-3">
              {visibleJobs.map((job) => <div className="col-12 col-md-6 col-xl-4" key={job.id}><JobCard job={job} /></div>)}
            </div>
            <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onPageChange={(nextPage) => updateParams({ page: String(nextPage) }, false)} />
          </>
        )}
      </section>
      {showDialog && <JobFormDialog onClose={() => setShowDialog(false)} />}
    </>
  )
}

function sortJobs(a: Job, b: Job, sort: string): number {
  if (sort === 'title-asc' || sort === 'title-desc') {
    const order = a.title.localeCompare(b.title, 'uk')
    return sort === 'title-asc' ? order : -order
  }
  const order = new Date(a.publicationDate).getTime() - new Date(b.publicationDate).getTime()
  return sort === 'date-asc' ? order : -order
}
