"use client";

type Props = {
  currentPage: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  isLoading?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPageSelect: (page: number) => void;
};

// Builds the list of page items to render: always shows the first and last page,
// a sliding window of current ± 1, and "ellipsis" where gaps exist.
// The threshold of 7 matches the maximum items the windowed layout can produce
// (1 · … · prev · cur · next · … · last), so shorter lists are shown in full.
function getPageNumbers(
  current: number,
  total: number,
): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const result: (number | "ellipsis")[] = [1];

  const leftEdge = Math.max(2, current - 1);
  const rightEdge = Math.min(total - 1, current + 1);

  if (leftEdge > 2) result.push("ellipsis");
  for (let p = leftEdge; p <= rightEdge; p++) result.push(p);
  if (rightEdge < total - 1) result.push("ellipsis");

  result.push(total);
  return result;
}

export default function Pagination({
  currentPage,
  totalPages,
  hasPrev,
  hasNext,
  isLoading = false,
  onPrev,
  onNext,
  onPageSelect,
}: Props) {
  const pages = totalPages > 0 ? getPageNumbers(currentPage, totalPages) : [];

  return (
    <div className="shrink-0 pt-3 flex items-center justify-center gap-2 flex-wrap">
      <button
        onClick={onPrev}
        disabled={!hasPrev || isLoading}
        className="px-4 py-1.5 bg-secondary text-text font-semibold rounded-lg hover:bg-secondary-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
      >
        ← Prev
      </button>

      {/* Compact label on small screens */}
      <span className="sm:hidden text-text-secondary text-sm tabular-nums">
        {currentPage} / {totalPages || "—"}
      </span>

      {/* Page number buttons on sm+ */}
      <div className="hidden sm:flex items-center gap-1">
        {isLoading && totalPages === 0
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-8 h-7 bg-secondary rounded-lg animate-pulse" />
            ))
          : pages.map((p, i) =>
              p === "ellipsis" ? (
                <span key={`ellipsis-${i}`} className="px-1 text-text-muted text-sm select-none">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => onPageSelect(p)}
                  disabled={isLoading}
                  className={`min-w-[2rem] h-7 px-1.5 rounded-lg text-sm font-medium transition-colors
                    ${
                      p === currentPage
                        ? "bg-accent text-bg"
                        : "bg-secondary text-text-secondary hover:bg-secondary-hover hover:text-text disabled:opacity-50"
                    }`}
                >
                  {p}
                </button>
              ),
            )}
      </div>

      <button
        onClick={onNext}
        disabled={!hasNext || isLoading}
        className="px-4 py-1.5 bg-secondary text-text font-semibold rounded-lg hover:bg-secondary-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
      >
        Next →
      </button>
    </div>
  );
}
