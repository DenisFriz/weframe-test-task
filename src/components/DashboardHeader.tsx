import { Sparkles, Loader2 } from 'lucide-react'

interface DashboardHeaderProps {
  onAnalyze: () => void
  isLoading: boolean
}

export function DashboardHeader({ onAnalyze, isLoading }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-slate-900">Agency Planner</h1>
          <p className="text-xs text-slate-500">Resource Planning Dashboard</p>
        </div>
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze
            </>
          )}
        </button>
      </div>
    </header>
  )
}
