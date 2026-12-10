export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Сторінки вакансій">
      <ul className="pagination justify-content-center mt-4">
        <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
          <button className="page-link" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Назад</button>
        </li>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
          <li className={`page-item${pageNumber === page ? ' active' : ''}`} key={pageNumber}>
            <button className="page-link" aria-current={pageNumber === page ? 'page' : undefined} onClick={() => onPageChange(pageNumber)}>
              {pageNumber}
            </button>
          </li>
        ))}
        <li className={`page-item${page >= totalPages ? ' disabled' : ''}`}>
          <button className="page-link" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Далі</button>
        </li>
      </ul>
    </nav>
  )
}
