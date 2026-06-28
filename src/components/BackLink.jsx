import Link from 'next/link';
import styles from './BackLink.module.css';

export default function BackLink({ href = "/", text = "Back to Home" }) {
  return (
    <div className={styles.backBtnContainer}>
      <Link href={href} className={styles.backLink}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        {text}
      </Link>
    </div>
  );
}
