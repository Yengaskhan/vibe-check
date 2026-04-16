'use client'

import { useState } from 'react'

type Result = { score: number, verdict: string, bullets: string[] }

export default function Home() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.includes('github.com/')) {
      setError('Please enter a valid GitHub repo URL')
      return
    }

    setError('')
    setResult(null)
    setLoading(true)

    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoUrl: url }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  const shareOnX = () => {
    if (!result) return
    const text = `My project scored ${result.score}/100 on the vibe check: "${result.verdict}" 😤\n\nCheck yours:`
    const shareUrl = window.location.origin
    window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank')
  }

  const copyResult = () => {
    if (!result) return
    navigator.clipboard.writeText(`Vibe Score: ${result.score}/100\n"${result.verdict}"\n\n${result.bullets.map(b => `• ${b}`).join('\n')}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-xl">
        <h1 className="text-center text-4xl font-black tracking-tight text-white sm:text-5xl">
          Vibe Check
        </h1>
        <p className="mt-3 text-center text-[15px] text-white/30">
          How vibe-coded is your project?
        </p>

        <form onSubmit={handleSubmit} className="mt-10">
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/user/repo"
              className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-[14px] text-white placeholder-white/20 outline-none transition-all focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="shrink-0 rounded-xl bg-emerald-600 px-5 py-3 text-[14px] font-semibold text-white transition-all hover:bg-emerald-500 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check'}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/[0.05] px-4 py-3">
            <p className="text-[13px] text-red-400">{error}</p>
          </div>
        )}

        {loading && (
          <div className="mt-10 flex flex-col items-center">
            <svg className="h-8 w-8 animate-spin text-emerald-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="mt-3 text-[14px] text-white/40">Analyzing vibes...</p>
          </div>
        )}

        {result && (
          <div className="mt-10 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8">
            <div className="text-center">
              <div className={`text-7xl font-black tabular-nums ${getScoreColor(result.score)}`}>
                {result.score}
              </div>
              <p className="mt-1 text-[13px] text-white/30">/ 100 vibe coded</p>
              <p className="mt-4 text-[18px] font-bold italic text-white/70">
                &ldquo;{result.verdict}&rdquo;
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {result.bullets.map((bullet, i) => (
                <div key={i} className="flex gap-2 text-[14px] text-white/50">
                  <span className="shrink-0 text-emerald-400">•</span>
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={shareOnX}
                className="flex-1 rounded-xl bg-white/[0.06] px-4 py-2.5 text-[13px] font-medium text-white/60 transition-all hover:bg-white/[0.1] hover:text-white"
              >
                Share on X
              </button>
              <button
                onClick={copyResult}
                className="flex-1 rounded-xl border border-white/[0.08] px-4 py-2.5 text-[13px] font-medium text-white/40 transition-all hover:text-white/70"
              >
                {copied ? '✓ Copied!' : 'Copy Result'}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
