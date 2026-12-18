import { useEffect, useState } from 'react'
import Translation from '../../shared/components/Translation'
import styles from './MyMoneyNow.module.scss'

import { supabase } from '../../shared/lib/supabase'
import { useMonth, fields, digits, type Amount } from './useMonth'

const won = new Intl.NumberFormat('ko-KR')
function currentMonth() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

type SaveProps = { onUnsavedChange: (unsaved: boolean) => void }

export default function MyMoneyNow({ onUnsavedChange }: SaveProps) {
  const [month, setMonth] = useState(currentMonth)
  return <MonthSheet key={month} onUnsavedChange={onUnsavedChange} month={month} setMonth={setMonth} />
}

function MonthSheet({ month, setMonth, onUnsavedChange }: SaveProps & { month: string, setMonth: (value: string) => void }) {
  const { data, status, unsaved, save } = useMonth(month)
  useEffect(() => { onUnsavedChange(unsaved) }, [onUnsavedChange, unsaved])
  const [focused, setFocused] = useState<Amount>()
  const [invalid, setInvalid] = useState<Amount>()

  const assets = Number(data.balance) + Number(data.cash) + Number(data.savings)
  const liabilities = Number(data.card) + Number(data.debt)

  function changeAmount(id: Amount, value: string) {
    const raw = value.replace(/,/g, '')
    if (!digits.test(raw)) {
      setInvalid(id)
      return
    }
    setInvalid(undefined)
    save({ ...data, [id]: raw })
  }

  return (
    <section className={styles.sheet} aria-label="My Money Now">
      <div className={styles.toolbar}>
        <label>Month <Translation>기준 월</Translation>
          <input type="month" value={month} disabled={unsaved} onChange={event => {
            const value = event.target.value
            if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return
            setMonth(value)
          }} />
        </label>
        <span role="status">
          {status === 'loading' && <>Loading… <Translation>불러오는 중</Translation></>}
          {status === 'pending' && <>Saving… <Translation>저장 중</Translation></>}
          {status === 'empty' && (supabase ? <>Cloud autosave <Translation>클라우드 자동 저장</Translation></> : <>Autosaves in this browser <Translation>이 브라우저에 자동 저장</Translation></>)}
          {status === 'saved' && (supabase ? <>Saved to cloud <Translation>클라우드에 저장됨</Translation></> : <>Saved in this browser <Translation>이 브라우저에 저장됨</Translation></>)}
        </span>
      </div>
      {status === 'unavailable' ? (
        <p role="alert">Unable to read this month. <Translation>기록을 불러올 수 없습니다. 연결과 저장 설정을 확인하세요.</Translation></p>
      ) : status === 'import' ? (
        <button type="button" onClick={() => save(data)}>Import this month from this browser <Translation>이달의 기존 기록을 클라우드로 복사</Translation></button>
      ) : status !== 'loading' && (
        <>
          {status === 'conflict' && <p role="alert">Another device saved changes. Copy your edits before reloading. <Translation>다른 기기에서 변경되어 저장이 중단됐습니다. 입력 내용을 복사한 후 새로고침하세요.</Translation></p>}
          <dl className={styles.totals}>
            {([
              ['Assets', '총자산', assets],
              ['Liabilities', '총부채', liabilities],
              ['Net worth', '순자산', assets - liabilities],
            ] as const).map(([title, ko, amount]) => (
              <div key={title}>
                <dt>{title} <Translation>{ko}</Translation></dt>
                <dd className="amount">₩{won.format(amount)}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.note}>Exclude savings from your account balance. <Translation>계좌 잔액에서 별도로 적은 저축액은 빼주세요.</Translation></p>
          <div className={styles.fields}>
            {fields.map(([id, title, ko]) => (
              <label key={id}>
                <span>{title} <Translation>{ko}</Translation></span>
                <span className={styles.money}>₩
                  <input name={id} type="text" inputMode="numeric" autoComplete="off" placeholder="0" value={focused === id || !data[id] ? data[id] : won.format(Number(data[id]))} onFocus={() => setFocused(id)} onBlur={() => setFocused(undefined)} onChange={event => changeAmount(id, event.target.value)} aria-invalid={invalid === id} />
                </span>
                {invalid === id && <span role="alert">Enter up to 15 digits. <Translation>15자리 이내의 정수만 입력하세요.</Translation></span>}
              </label>
            ))}
          </div>
          <label className={styles.concern}>
            Biggest spending concern <Translation>가장 고민되는 지출</Translation>
            <textarea name="concern" rows={3} value={data.concern} onChange={event => save({ ...data, concern: event.target.value })} />
          </label>
          {status === 'failed' && (
            <p role="alert">Changes not saved. <Translation>저장하지 못했습니다. 페이지를 닫기 전에 다시 시도하세요.</Translation>{' '}
              <button type="button" onClick={() => save(data)}>Retry <Translation>다시 시도</Translation></button>
            </p>
          )}
        </>
      )}
    </section>
  )
}
