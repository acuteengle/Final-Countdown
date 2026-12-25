import { useEffect, useRef, useState } from 'react'
import { Home } from './components/Home'
import { SettingsPanel } from './components/SettingsPanel'
import { SetupForm } from './components/SetupForm'
import { startOfToday } from './dates'
import { loadState, saveState } from './storage'
import type { AppState, Profile } from './types'
import './App.css'

function App() {
  const [state, setState] = useState<AppState>(() => loadState())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsMounted, setSettingsMounted] = useState(false)
  const [today, setToday] = useState(() => startOfToday())
  const settingsCloseTimer = useRef<number | null>(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = startOfToday()
      setToday((current) =>
        current.getTime() === next.getTime() ? current : next,
      )
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  function completeSetup(profile: Profile) {
    setState((current) => ({ ...current, profile }))
  }

  function openSettings() {
    if (settingsCloseTimer.current != null) {
      window.clearTimeout(settingsCloseTimer.current)
      settingsCloseTimer.current = null
    }
    setSettingsMounted(true)
    window.requestAnimationFrame(() => setSettingsOpen(true))
  }

  function closeSettings() {
    setSettingsOpen(false)
    if (settingsCloseTimer.current != null) {
      window.clearTimeout(settingsCloseTimer.current)
    }
    settingsCloseTimer.current = window.setTimeout(() => {
      setSettingsMounted(false)
      settingsCloseTimer.current = null
    }, 280)
  }

  return (
    <>
      {state.profile ? (
        <Home
          state={state}
          today={today}
          onOpenSettings={openSettings}
          onSaveMoney={(savings, annualReturn, stageDrop) =>
            setState((current) =>
              current.profile
                ? {
                    ...current,
                    profile: { ...current.profile, savings, annualReturn, stageDrop },
                  }
                : current,
            )
          }
        />
      ) : (
        <SetupForm onComplete={completeSetup} />
      )}

      {settingsMounted && state.profile ? (
        <SettingsPanel
          state={state}
          open={settingsOpen}
          onClose={closeSettings}
          onSave={(next) => {
            setState(next)
            closeSettings()
          }}
        />
      ) : null}
    </>
  )
}

export default App
