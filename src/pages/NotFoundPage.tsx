import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="not-found-page text-center">
      <span className="not-found-code">404</span>
      <h1 className="h2">Сторінку не знайдено</h1>
      <p className="text-secondary">Схоже, це посилання більше не веде до потрібної сторінки.</p>
      <Link className="btn btn-primary" to="/jobs">На головну</Link>
    </section>
  )
}
