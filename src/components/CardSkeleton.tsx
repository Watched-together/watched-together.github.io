interface CardSkeletonProps {
  count?: number
}

export function CardSkeleton({ count = 12 }: CardSkeletonProps) {
  return (
    <div className="card-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card skeleton-card">
          <div className="thumb shimmer" />
          <div className="card-body">
            <div className="line shimmer" style={{ width: '85%', height: 14 }} />
            <div className="line shimmer" style={{ width: '55%', height: 11 }} />
          </div>
        </div>
      ))}
    </div>
  )
}
