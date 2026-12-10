export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3" role="alert">
      <span>{message}</span>
      <button className="btn btn-outline-danger" onClick={onRetry} type="button">Спробувати ще</button>
    </div>
  )
}
