import styles from './Translation.module.scss'

export default function Translation({ children }: { children: string }) {
  return <small className={styles.translation} lang="ko">({children})</small>
}
