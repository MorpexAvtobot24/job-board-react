export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state text-center">
      <div className="empty-state-icon" aria-hidden="true">⌕</div>
      <h2 className="h5">{title}</h2>
      <p className="text-secondary mb-0">{description}</p>
    </div>
  )
}
