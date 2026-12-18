import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../shared/lib/supabase'

export const fields = [
  ['balance', 'Account balance', '계좌 잔액'],
  ['cash', 'Cash', '현금'],
  ['savings', 'Savings', '저축'],
  ['income', 'Monthly income', '월 수입'],
  ['card', 'Upcoming card payments', '카드 결제 예정액'],
  ['debt', 'Money borrowed', '빌린 돈'],
] as const

export type Amount = typeof fields[number][0]
type Snapshot = Record<Amount | 'concern', string>
const empty: Snapshot = { balance: '', cash: '', savings: '', income: '', card: '', debt: '', concern: '' }

export const digits = /^\d{0,15}$/

function storageKey(month: string) {
  return 'money.log:my-money-now:v1:' + month
}

function readMonth(month: string) {
  try {
    const raw = localStorage.getItem(storageKey(month))
    if (raw === null) return { data: empty, status: 'empty' } as const
    const data = JSON.parse(raw)
    if (valid(data)) return { data: data as Snapshot, status: 'saved' } as const
  } catch {
    // Leave an unreadable record untouched.
  }
  return { data: empty, status: 'unavailable' } as const
}


function valid(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Snapshot>
  return typeof row.concern === 'string' && fields.every(([id]) =>
    typeof row[id] === 'string' && digits.test(row[id]))
}

type MonthRecord = {
  data: Snapshot
  status: 'empty' | 'saved' | 'failed' | 'unavailable' | 'loading' | 'pending' | 'conflict' | 'import'
  revision?: number
}

export function useMonth(month: string) {
  const [record, setRecord] = useState<MonthRecord>(() =>
    supabase ? { data: empty, status: 'loading' } : readMonth(month))
  const writing = useRef(false)
  const { data, status, revision = 0 } = record
  const unsaved = status === 'pending' || status === 'failed' || status === 'conflict'

  useEffect(() => {
    const client = supabase
    if (!client) return
    let active = true
    async function load() {
      const { data: row, error } = await client!.from('money_log_months')
        .select('snapshot,revision').eq('month', month).maybeSingle()
      if (!active) return
      if (error || (row && !valid(row.snapshot))) {
        setRecord({ data: empty, status: 'unavailable' })
      } else if (row) {
        setRecord({ data: row.snapshot, revision: row.revision, status: 'saved' })
      } else {
        const local = readMonth(month)
        setRecord({ data: local.data, status: local.status === 'saved' ? 'import' : local.status })
      }
    }
    void load()
    return () => { active = false }
  }, [month])

  useEffect(() => {
    if (!unsaved) return
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  useEffect(() => {
    const client = supabase
    if (!client || status !== 'pending' || writing.current) return
    const timer = window.setTimeout(async () => {
      writing.current = true
      try {
        const table = client.from('money_log_months')
        const payload = { snapshot: data, revision: revision + 1 }
        const query = revision === 0
          ? table.insert({ month, ...payload })
          : table.update(payload).eq('month', month).eq('revision', revision)
        const result = await query.select('revision').maybeSingle()
        setRecord(latest => {
          if (result.error && result.error.code !== '23505') return { ...latest, status: 'failed' }
          if (!result.data) return { ...latest, status: 'conflict' }
          return { ...latest, revision: result.data.revision, status: latest.data === data ? 'saved' : 'pending' }
        })
      } catch {
        setRecord(latest => ({ ...latest, status: 'failed' }))
      } finally {
        writing.current = false
      }
    }, 400)
    return () => window.clearTimeout(timer)
  }, [month, status, data, revision])

  function save(next: Snapshot) {
    if (supabase) {
      setRecord(previous => ({ ...previous, data: next, status: previous.status === 'conflict' ? 'conflict' : 'pending' }))
      return
    }
    try {
      localStorage.setItem(storageKey(month), JSON.stringify(next))
      setRecord({ data: next, status: 'saved' })
    } catch {
      setRecord({ data: next, status: 'failed' })
    }
  }

  return { data, status, unsaved, save }
}
