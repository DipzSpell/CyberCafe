const BUDDIES = [
  { name: 'guddu_sweetboy', status: 'Offline' },
  { name: 'sim_ran_143', status: 'Offline' },
  { name: 'RoCkStAr_MoNtY', status: 'Offline' },
  { name: 'preeti4frndship', status: 'Offline' },
  { name: 'Bhaiya (Counter)', status: 'busy' },
  { name: 'dumping_gr0und', status: 'Offline' },
]

export default function YahooMessenger() {
  const online = BUDDIES.filter((b) => b.status !== 'Offline').length

  return (
    <div className="flex h-full flex-col">
      <div className="os-yahoo-group">
        Friends ({online}/{BUDDIES.length} online)
      </div>
      <div className="flex-1">
        {BUDDIES.map((b) => (
          <div
            key={b.name}
            className={`os-yahoo-buddy${b.status === 'busy' ? ' os-yahoo-buddy--busy' : ''}`}
          >
            <span className="os-yahoo-dot" aria-hidden="true" />
            <span className="min-w-0 truncate">{b.name}</span>
            <span className="ml-auto flex-shrink-0 text-[10px]">({b.status})</span>
          </div>
        ))}
      </div>
    </div>
  )
}
