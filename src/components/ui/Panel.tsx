interface PanelProps {
  title: string
  subtitle?: string
  headerRight?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function Panel({ title, subtitle, headerRight, children, className = '' }: PanelProps) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
      <div className="border-b border-slate-200 px-4 py-4 sm:px-6 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {headerRight && <div>{headerRight}</div>}
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  )
}
