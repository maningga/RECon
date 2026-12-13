import { ChevronLeft, ChevronRight } from 'lucide-react';

export function LoadStatus({ loading, error, empty }) {
  if (loading) return <p className="recon-notice" role="status">Loading…</p>;
  if (error) return <p className="recon-notice" role="alert">{error}</p>;
  return empty ? <p className="recon-notice" role="status">{empty}</p> : null;
}

export function Pagination({ page, pages, count, pageSize, setPage }) {
  const start = count ? (page - 1) * pageSize + 1 : 0;
  return <div className="logs-card__footer">
    <p className="logs-card__count">
      Showing {start} to {Math.min(page * pageSize, count)} of {count.toLocaleString()} entries
    </p>
    <div className="pagination">
      <button type="button" className="pagination__arrow" disabled={page <= 1}
        onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={14} /></button>
      <span>Page {page} of {pages}</span>
      <button type="button" className="pagination__arrow" disabled={page >= pages}
        onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={14} /></button>
    </div>
  </div>;
}
