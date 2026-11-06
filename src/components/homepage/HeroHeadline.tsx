import styles from './HeroHeadline.module.css'

export default function HeroHeadline() {
  return (
    <div className={styles.composition}>
      <h1 id="hero-heading" className={styles.heading}>
        <span className={styles.ai}>AI</span>{' '}
        <span className={styles.selection}>
          <span className={styles.selectedWord}>Thumbnail</span>
          <span className={`${styles.handle} ${styles.topLeft}`} aria-hidden="true" />
          <span className={`${styles.handle} ${styles.topRight}`} aria-hidden="true" />
          <span className={`${styles.handle} ${styles.bottomLeft}`} aria-hidden="true" />
          <span className={`${styles.handle} ${styles.bottomRight}`} aria-hidden="true" />
          <span className={styles.cursor} aria-hidden="true">
            <svg viewBox="0 0 36 42" fill="none">
              <path d="M3 2L33 25L19 27L12 40L3 2Z" fill="#FF4D9E" stroke="#FFE1EF" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
            <span className={styles.cursorLabel}>You, but viral.</span>
          </span>
        </span>{' '}
        <span className={styles.maker}>
          Maker<span className={styles.period}>.</span>
          <svg className={styles.underline} viewBox="0 0 300 25" fill="none" aria-hidden="true">
            <path d="M4 17C79 2 185 2 295 10M57 23C130 11 202 9 262 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </span>
      </h1>
    </div>
  )
}
