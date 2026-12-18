import { useEffect, useState } from 'react'
import HomePage from '../pages/home/HomePage'
import Translation from '../shared/components/Translation'
import { cloudConfigured, supabase } from '../shared/lib/supabase'
import styles from './App.module.scss'

export default function App() {
  const [state, setState] = useState<'loading' | 'login' | 'owner' | 'denied' | 'error'>('loading')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(() => new URLSearchParams(location.search).has('error') || location.hash.includes('error='))
  const [disabled, setDisabled] = useState(false)

  useEffect(() => {
    const client = supabase
    if (!client) return
    let serial = 0
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const request = ++serial
      if (!session) {
        setState('login')
        return
      }
      // Run the query outside the auth callback to avoid holding the session lock.
      void Promise.resolve().then(async () => {
        const result = await client.from('money_log_owner').select('user_id')
          .eq('user_id', session.user.id).maybeSingle()
        if (request === serial) setState(result.error ? 'error' : result.data ? 'owner' : 'denied')
      })
    })
    return () => {
      serial++
      data.subscription.unsubscribe()
    }
  }, [])

  async function login() {
    if (!supabase) return
    setBusy(true)
    setFailed(false)
    setDisabled(false)
    try {
      // Avoid navigating to a raw API error while the provider is disabled.
      const settings = await fetch(import.meta.env.VITE_SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/settings', {
        headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      })
      if (!settings.ok) throw new Error('Auth settings unavailable')
      if (!(await settings.json()).external?.google) {
        setDisabled(true)
        return
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/',
          queryParams: { prompt: 'select_account' },
        },
      })
      setFailed(Boolean(error))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  if (!cloudConfigured || state === 'owner') return <HomePage />

  return (
    <main className={styles.auth}>
      <h1>money.log</h1>
      {!supabase ? <p role="alert">Invalid Supabase settings. <Translation>연결 설정을 확인하세요.</Translation></p>
        : state === 'loading' ? <p>Connecting… <Translation>연결 중</Translation></p>
        : state === 'login' ? (
          <>
            <button type="button" disabled={busy} onClick={login}>Sign in with Google <Translation>Google 계정으로 로그인</Translation></button>
            {disabled && <p role="alert">Google sign-in is not configured. <Translation>Supabase에서 Google 로그인 설정이 필요합니다.</Translation></p>}
            {failed && <p role="alert">Sign-in failed. <Translation>허용된 Google 계정으로 다시 시도하세요.</Translation></p>}
          </>
        ) : (
          <>
            {state === 'denied' ? <p>Access denied. <Translation>허용된 계정만 접근할 수 있습니다.</Translation></p>
              : <p>Connection failed. <Translation>연결 상태와 권한 설정을 확인하세요.</Translation></p>}
            <button onClick={() => location.reload()}>Retry <Translation>다시 시도</Translation></button>
            <button onClick={() => supabase?.auth.signOut({ scope: 'local' })}>Sign out <Translation>로그아웃</Translation></button>
          </>
        )}
    </main>
  )
}
