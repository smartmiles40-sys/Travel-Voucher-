export function CardSkeleton() {
  return (
    <div className="rounded-xl border p-4 animate-pulse" style={{ backgroundColor: '#F8F6F7', borderColor: 'rgba(203, 216, 206, 0.2)', backgroundImage: 'linear-gradient(90deg, #F8F6F7 0%, rgba(203, 216, 206, 0.1) 50%, #F8F6F7 100%)' }}>
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-lg flex-shrink-0" style={{ backgroundColor: 'rgba(203, 216, 206, 0.2)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-4 rounded" style={{ backgroundColor: 'rgba(203, 216, 206, 0.2)' }} />
          <div className="h-3 rounded w-1/2" style={{ backgroundColor: 'rgba(203, 216, 206, 0.1)' }} />
        </div>
      </div>
    </div>
  )
}

export function TableRowSkeleton() {
  return (
    <tr className="animate-pulse">
      {[1, 2, 3, 4, 5].map(i => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded w-full" style={{ backgroundColor: 'rgba(203, 216, 206, 0.2)' }} />
        </td>
      ))}
    </tr>
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 rounded w-1/3" style={{ backgroundColor: 'rgba(203, 216, 206, 0.2)' }} />
      <div className="h-4 rounded w-1/2" style={{ backgroundColor: 'rgba(203, 216, 206, 0.1)' }} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {[1, 2, 3, 4].map(i => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
