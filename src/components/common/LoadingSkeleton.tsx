export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[4/5] w-full bg-[#E1E7F0]/80 mb-3 sm:mb-4" />
          <div className="h-3 w-20 sm:w-24 bg-[#E1E7F0] mb-2" />
          <div className="h-4 sm:h-5 w-3/4 bg-[#E1E7F0] mb-2" />
          <div className="h-4 w-16 sm:w-20 bg-[#E1E7F0]" />
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-[#E1E7F0]">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex items-center justify-between gap-4 py-4 px-4 animate-pulse">
          {Array.from({ length: cols }).map((__, colIdx) => (
            <div
              key={colIdx}
              className="h-4 bg-[#E1E7F0]"
              style={{ width: colIdx === 0 ? '28%' : '14%' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
