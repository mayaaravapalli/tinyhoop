import { useCallback, useState } from 'react'
import Court from './Court.tsx'
import { pickMiss, pickSwish } from './sounds'
import { loadData, pct, recordShot, resetStats, type AppData } from './store'

function clearStats(): AppData {
  resetStats()
  return loadData()
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData())
  const [streak, setStreak] = useState(0)
  const [quip, setQuip] = useState<string | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [resetToken, setResetToken] = useState(0)

  const handleResult = useCallback(
    (result: 'swish' | 'miss') => {
      const nextStreak = result === 'swish' ? streak + 1 : 0
      setStreak(nextStreak)
      setQuip(result === 'swish' ? pickSwish() : pickMiss())
      setData((d) => recordShot(d, result === 'swish', nextStreak))
    },
    [streak],
  )

  const accuracy = pct(data.made, data.attempts)

  return (
    <div className="app">
      <div className="shell-card">
        <header className="app-header">
          <div className="title-lockup">
            <span className="spark-mark" aria-hidden>
              🏀
            </span>
            <div>
              <p className="eyebrow">mini basketball</p>
              <h1 className="brand-title">tiny hoop</h1>
            </div>
          </div>
          <button
            type="button"
            className="sound-toggle"
            onClick={() => setSoundOn((v) => !v)}
            aria-pressed={soundOn}
            title={soundOn ? 'mute sounds' : 'enable sounds'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        </header>

        <main className="main">
          <div className="page">
            <div className="page-header">
              <div>
                <p className="eyebrow">hold & release</p>
                <h2 className="page-title">charge your shot</h2>
              </div>
              <div className="stat-cluster">
                {streak > 0 && (
                  <p className="stat-pill hot">
                    <span className="eyebrow">streak</span>
                    <strong>{streak}🔥</strong>
                  </p>
                )}
                {data.made > 0 && (
                  <p className="stat-pill">
                    <span className="eyebrow">made</span>
                    <strong>{data.made}</strong>
                  </p>
                )}
              </div>
            </div>

            <Court soundOn={soundOn} onResult={handleResult} resetToken={resetToken} />

            {quip && (
              <p className="quip" aria-live="polite">
                {quip}
              </p>
            )}

            <p className="hint">hold to charge · move your cursor to aim the purple line · release to shoot</p>

            {accuracy !== null && (
              <p className="meta-line">
                {accuracy}% accuracy · best streak {data.bestStreak}
              </p>
            )}

            {data.attempts > 8 && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setData(clearStats())
                  setStreak(0)
                  setQuip(null)
                  setResetToken((n) => n + 1)
                }}
              >
                reset stats
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
