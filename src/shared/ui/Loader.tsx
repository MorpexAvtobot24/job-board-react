export function Loader({ label = 'Завантаження...' }: { label?: string }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="spinner-border text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
