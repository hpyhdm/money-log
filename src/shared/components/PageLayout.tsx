import type { ReactNode } from 'react'
import styles from './PageLayout.module.scss'

type PageLayoutProps = {
  children: ReactNode
  actions?: ReactNode
}

export default function PageLayout({ children, actions }: PageLayoutProps) {
  return (
    <div className={styles.container} id="top">
      <header className={styles.header}>
        <h1><a href="#top">money.log</a></h1>
        <div className={styles.actions}>{actions}</div>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  )
}
