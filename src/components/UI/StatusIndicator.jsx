function formatLastSeen(date) {
  if (!date) return ''
  const now = new Date()
  const diff = (now - date) / 1000
  const mins = Math.floor(diff / 60)
  const hours = Math.floor(diff / 3600)
  const days = Math.floor(diff / 86400)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`

  if (hours < 24) {
    const h = date.getHours().toString().padStart(2, '0')
    const m = date.getMinutes().toString().padStart(2, '0')
    return `today at ${h}:${m}`
  }

  if (days < 7) {
    const h = date.getHours().toString().padStart(2, '0')
    const m = date.getMinutes().toString().padStart(2, '0')
    return `${date.toLocaleDateString('en-US', { weekday: 'long' })} at ${h}:${m}`
  }

  const d = date.getDate().toString().padStart(2, '0')
  const mon = date.toLocaleDateString('en-US', { month: 'short' })
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${d} ${mon} at ${h}:${m}`
}

export default function StatusIndicator({ status, lastSeen }) {
  if (status === 'online') {
    return (
      <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
        <span className="w-2 h-2 rounded-full bg-[#25D366] inline-block" />
        online
      </span>
    )
  }

  if (status === 'typing') {
    return (
      <span className="text-xs italic text-[#25D366]">typing...</span>
    )
  }

  if (lastSeen) {
    return (
      <span className="text-xs text-gray-400 dark:text-gray-500">
        {formatLastSeen(lastSeen)}
      </span>
    )
  }

  return (
    <span className="text-xs text-gray-400 dark:text-gray-500">offline</span>
  )
}
