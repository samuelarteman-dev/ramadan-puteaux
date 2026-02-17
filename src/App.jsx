import { useState, useEffect, useMemo } from 'react'
import schedule, { ALL_DATES, RAMADAN_START, RAMADAN_END } from './data/schedule'

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getToday() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getDayNumber(dateStr) {
  const idx = ALL_DATES.indexOf(dateStr)
  return idx >= 0 ? idx + 1 : null
}

function parseTime(dateStr, timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  const d = new Date(dateStr + 'T00:00:00')
  d.setHours(h, m, 0, 0)
  return d
}

function useCountdown(selectedDate) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const today = getToday()
  const dayData = schedule[today]

  if (!dayData) return null

  const imsakTime = parseTime(today, dayData.imsak)
  const maghribTime = parseTime(today, dayData.maghrib)

  let target, label
  if (now < imsakTime) {
    target = imsakTime
    label = 'Imsak'
  } else if (now < maghribTime) {
    target = maghribTime
    label = 'Iftar'
  } else {
    const nextDate = ALL_DATES[ALL_DATES.indexOf(today) + 1]
    if (nextDate && schedule[nextDate]) {
      target = parseTime(nextDate, schedule[nextDate].imsak)
      label = 'Imsak (demain)'
    } else {
      return null
    }
  }

  const diff = Math.max(0, Math.floor((target - now) / 1000))
  const hours = Math.floor(diff / 3600)
  const minutes = Math.floor((diff % 3600) / 60)
  const seconds = diff % 60

  return {
    label,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

function App() {
  const today = getToday()
  const defaultDate = ALL_DATES.includes(today) ? today : RAMADAN_START
  const [selectedDate, setSelectedDate] = useState(defaultDate)
  const countdown = useCountdown(selectedDate)
  const dayData = schedule[selectedDate]
  const dayNumber = getDayNumber(selectedDate)
  const isToday = selectedDate === today

  const navigateDay = (offset) => {
    const idx = ALL_DATES.indexOf(selectedDate)
    const newIdx = idx + offset
    if (newIdx >= 0 && newIdx < ALL_DATES.length) {
      setSelectedDate(ALL_DATES[newIdx])
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col items-center px-4 py-8 font-sans">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">&#x1F319;</div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Ramadan Puteaux
        </h1>
        <p className="text-amber-400/80 text-sm mt-1 font-medium">2026 / 1447 H</p>
      </div>

      {/* Date navigator */}
      <div className="w-full max-w-md mb-6">
        <div className="flex items-center justify-between bg-white/5 backdrop-blur rounded-2xl p-3 border border-white/10">
          <button
            onClick={() => navigateDay(-1)}
            disabled={ALL_DATES.indexOf(selectedDate) === 0}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors text-lg"
          >
            &#x276E;
          </button>

          <div className="flex-1 text-center">
            <input
              type="date"
              value={selectedDate}
              min={RAMADAN_START}
              max={RAMADAN_END}
              onChange={(e) => {
                if (schedule[e.target.value]) setSelectedDate(e.target.value)
              }}
              className="bg-transparent border-none text-white text-center text-sm cursor-pointer outline-none w-full [color-scheme:dark]"
            />
          </div>

          <button
            onClick={() => navigateDay(1)}
            disabled={ALL_DATES.indexOf(selectedDate) === ALL_DATES.length - 1}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors text-lg"
          >
            &#x276F;
          </button>
        </div>

        {!isToday && (
          <button
            onClick={() => setSelectedDate(today)}
            className="mt-2 w-full text-xs text-amber-400 hover:text-amber-300 transition-colors"
          >
            &#x2190; Revenir à aujourd'hui
          </button>
        )}
      </div>

      {/* Day info */}
      <div className="text-center mb-6">
        <p className="text-white/60 text-sm capitalize">{formatDate(selectedDate)}</p>
        {dayNumber && (
          <p className="text-amber-400 font-semibold text-lg mt-1">
            Jour {dayNumber} / {ALL_DATES.length}
          </p>
        )}
      </div>

      {/* Schedule cards */}
      {dayData ? (
        <div className="w-full max-w-md grid grid-cols-2 gap-4 mb-8">
          {/* Imsak */}
          <div className="bg-gradient-to-br from-indigo-900/60 to-indigo-800/30 backdrop-blur rounded-2xl p-6 border border-indigo-500/20 text-center">
            <div className="text-3xl mb-2">&#x1F305;</div>
            <p className="text-indigo-300 text-xs uppercase tracking-widest mb-2 font-medium">Imsak</p>
            <p className="text-3xl sm:text-4xl font-bold tabular-nums">{dayData.imsak}</p>
            <p className="text-white/40 text-xs mt-2">Fin du Suhur</p>
          </div>

          {/* Maghrib / Iftar */}
          <div className="bg-gradient-to-br from-amber-900/60 to-orange-800/30 backdrop-blur rounded-2xl p-6 border border-amber-500/20 text-center">
            <div className="text-3xl mb-2">&#x1F307;</div>
            <p className="text-amber-300 text-xs uppercase tracking-widest mb-2 font-medium">Maghrib</p>
            <p className="text-3xl sm:text-4xl font-bold tabular-nums">{dayData.maghrib}</p>
            <p className="text-white/40 text-xs mt-2">Iftar</p>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md bg-white/5 rounded-2xl p-8 text-center border border-white/10 mb-8">
          <p className="text-white/50">Pas de données pour cette date</p>
        </div>
      )}

      {/* Countdown */}
      {countdown && isToday && (
        <div className="w-full max-w-md bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10 text-center mb-8">
          <p className="text-white/50 text-xs uppercase tracking-widest mb-3">
            Prochain : {countdown.label}
          </p>
          <div className="flex justify-center gap-3">
            <div className="bg-white/10 rounded-xl px-4 py-3 min-w-[4rem]">
              <p className="text-2xl sm:text-3xl font-bold tabular-nums">{countdown.hours}</p>
              <p className="text-white/40 text-[10px] uppercase mt-1">heures</p>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white/30 self-start pt-3">:</div>
            <div className="bg-white/10 rounded-xl px-4 py-3 min-w-[4rem]">
              <p className="text-2xl sm:text-3xl font-bold tabular-nums">{countdown.minutes}</p>
              <p className="text-white/40 text-[10px] uppercase mt-1">min</p>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white/30 self-start pt-3">:</div>
            <div className="bg-white/10 rounded-xl px-4 py-3 min-w-[4rem]">
              <p className="text-2xl sm:text-3xl font-bold tabular-nums">{countdown.seconds}</p>
              <p className="text-white/40 text-[10px] uppercase mt-1">sec</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto pt-8 text-center text-white/30 text-xs">
        <p>Ramadan Puteaux 2026</p>
        <p className="mt-1">Horaires indicatifs - Consultez votre mosquée locale</p>
      </footer>
    </div>
  )
}

export default App
