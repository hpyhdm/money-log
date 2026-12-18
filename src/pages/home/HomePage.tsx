import { useState } from 'react'
import PageLayout from '../../shared/components/PageLayout'
import Translation from '../../shared/components/Translation'
import MyMoneyNow from '../my-money-now/MyMoneyNow'
import { supabase } from '../../shared/lib/supabase'
import styles from './HomePage.module.scss'

const groups = [
  {
    title: 'Planning & Tracking', ko: '계획과 기록',
    items: [
      ['01', 'My Money Now', '자산 현황'],
      ['02', 'Monthly Money Plan', '월간 예산', '수입 · 예산 · 소비 목표 · 고정비 납부일과 금액 · 카드 결제 예정액 · 메모',
        'Income · Budget · Spending goals · Fixed costs and due dates · Upcoming card payments · Notes'],
      ['03', 'Weekly Money', '주간 소비', '주간 예산과 목표 · 체크리스트 · 달성 보상 · 일별 소비와 낭비 금액 · 주간 회고',
        'Weekly budget and goals · Checklist · Rewards · Daily spending and avoidable expenses · Weekly review'],
    ],
  },
  {
    title: 'Monthly Review', ko: '월간 결산',
    items: [
      ['04', 'Monthly Review 1', '지출과 낭비율', '주차별 지출과 낭비 금액 · 낭비를 제외한 지출 · 월간 합계 · 낭비율',
        'Weekly spending and avoidable expenses · Spending after potential savings · Monthly totals · Share of avoidable spending'],
      ['05', 'Monthly Review 2', '소비 습관', '무지출 일수 · 배달비 · 카페 지출 · 자유 항목 2개 · 주간 및 월간 합계 · 메모',
        'No-spend days · Food delivery · Cafés · Two custom categories · Weekly and monthly totals · Notes'],
      ['06', 'Monthly Review 3', '이달의 회고', '잘한 점 · 피드백 · 다음 달 개선사항과 목표',
        'What went well · Feedback · Goals and changes for next month'],
    ],
  },
  {
    title: 'Savings', ko: '저축',
    items: [
      ['07', 'My Savings Goal', '저축 목표', '목표 금액과 달성률 · 출국까지 남은 기간 · 월 목표와 실제 저축액 · 추가 저축 가능액 · 실행 계획',
        'Savings target and progress · Time until departure · Monthly target vs. actual savings · Potential extra savings · Action plan'],
    ],
  },
] as const

const ids = groups.flatMap(group => group.items.map(([id]) => id))

export default function HomePage() {
  const [unsaved, setUnsaved] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const allOpen = expanded.length === ids.length

  function toggle(id: string) {
    setExpanded(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id])
  }

  const actions = (
    <>
      <button type="button" onClick={() => setExpanded(allOpen ? [] : ids)}>
        {allOpen ? 'Collapse all' : 'Expand all'} <Translation>{allOpen ? '전체 접기' : '전체 펼치기'}</Translation>
      </button>
      {supabase && <button type="button" disabled={unsaved} onClick={() => supabase?.auth.signOut({ scope: 'local' })}>Sign out <Translation>로그아웃</Translation></button>}
    </>
  )

  return (
    <PageLayout actions={actions}>
      <div className={styles.intro}>
        <p><strong>Money Log</strong>Track your monthly budget, spending and savings. <Translation>한 달의 예산과 소비, 저축을 기록하는 가계부</Translation></p>
        <span>{groups.length} groups · {ids.length} sections <Translation>{`${groups.length}개 그룹 · ${ids.length}개 항목`}</Translation></span>
      </div>
      {groups.map(group => (
        <section className={styles.group} key={group.title}>
          <h2>{group.title} <Translation>{group.ko}</Translation></h2>
          <ul>
            {group.items.map(([id, title, label, descriptionKo, description]) => (
              <li key={id}>
                <button className={styles.toggle} type="button" aria-expanded={expanded.includes(id)} aria-controls={`section-${id}`} onClick={() => toggle(id)}>
                  <span>{id}. {title}</span>
                  <Translation>{label}</Translation>
                </button>
                <div id={`section-${id}`} hidden={!expanded.includes(id)}>
                  {id === '01' ? <MyMoneyNow onUnsavedChange={setUnsaved} /> : (
                    <p className={styles.description}>{description} <Translation>{descriptionKo}</Translation></p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PageLayout>
  )
}
