import { Sparkles, Loader2, AlertCircle, ArrowRightLeft, AlertTriangle, Info, XCircle } from 'lucide-react'
import type { AISuggestion, SuggestionType, SuggestionsState } from '../types/index.ts'
import { Panel } from './ui/Panel.tsx'

interface AISuggestionsPanelProps {
  state: SuggestionsState
  onAnalyze: () => void
}

function SuggestionIcon({ type }: { type: SuggestionType }) {
  switch (type) {
    case 'overload':
      return <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
    case 'reassignment':
      return <ArrowRightLeft className="w-4 h-4 text-blue-500 flex-shrink-0" />
    case 'risk':
      return <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
    case 'info':
      return <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
  }
}

function PriorityBadge({ priority }: { priority: string }) {
  const classes =
    priority === 'high' ? 'bg-red-100 text-red-700' : priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'

  return <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${classes}`}>{priority}</span>
}

export function AISuggestionsPanel({ state, onAnalyze }: AISuggestionsPanelProps) {
  if (state.status === 'idle') {
    return (
      <Panel title="AI Analysis" headerRight={<Sparkles className="w-4 h-4 text-slate-400" />}>
        <div className="text-center py-8">
          <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-medium text-slate-900 mb-1">Ready to analyze</h3>
          <p className="text-xs text-slate-500 mb-4">Click the button below to get AI-powered resource suggestions.</p>
          <button
            onClick={onAnalyze}
            className="w-full px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            Run Analysis
          </button>
          {!import.meta.env.VITE_OPENAI_API_KEY && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">No VITE_OPENAI_API_KEY set — will use rule-based analysis.</p>
            </div>
          )}
        </div>
      </Panel>
    )
  }

  if (state.status === 'loading') {
    return (
      <Panel title="AI Analysis">
        <div className="py-8 text-center">
          <Loader2 className="w-8 h-8 text-slate-400 mx-auto mb-3 animate-spin" />
          <p className="text-xs text-slate-600 mb-4">Analyzing your team allocations...</p>
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
          </div>
        </div>
      </Panel>
    )
  }

  if (state.status === 'error') {
    return (
      <Panel title="AI Analysis">
        <div className="py-6">
          <div className="flex items-start gap-3 mb-4">
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700">{state.errorMessage || 'Failed to get suggestions'}</p>
          </div>
          <button
            onClick={onAnalyze}
            className="w-full px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title="AI Analysis">
      <div className="space-y-3">
        {state.suggestions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No suggestions at this time.</p>
        ) : (
          state.suggestions.map((suggestion: AISuggestion, idx: number) => (
            <div key={idx}>
              <div className="flex items-start gap-3">
                <SuggestionIcon type={suggestion.type} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 mb-1">
                    <p className="text-xs text-slate-700 flex-1">{suggestion.message}</p>
                    <PriorityBadge priority={suggestion.priority} />
                  </div>
                </div>
              </div>
              {idx < state.suggestions.length - 1 && <div className="mt-3 border-b border-slate-100" />}
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
        <p className="text-xs text-slate-500">
          {state.isRuleBased ? 'Rule-based analysis — set VITE_OPENAI_API_KEY for AI suggestions.' : 'Powered by GPT-4o-mini.'}
        </p>
        <button
          onClick={onAnalyze}
          className="w-full px-3 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
        >
          Re-run
        </button>
      </div>
    </Panel>
  )
}
