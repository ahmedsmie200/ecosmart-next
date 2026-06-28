import Link from 'next/link';
import Image from 'next/image';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer} id="footer-section">
      <div className={styles.footerTop}>
        <div className={styles.footerBrand}>
          <div className={styles.navLogo}>
            <Image src="/images/Logo.svg" alt="EcoSmart Logo" width={30} height={30} style={{ width: '30px', height: 'auto' }} />
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '18px', marginLeft: '8px' }}>EcoSmart</span>
          </div>
          <p>Empowering homes with smart technology for a sustainable and energy-efficient future.</p>
          <div className={styles.footerSocials}>
            <div className={styles.socialIcon}><img src="/images/Apple Store.svg" alt="Apple" /></div>
            <div className={styles.socialIcon}><img src="/images/Google Play.svg" alt="GooglePlay" /></div>
            <div className={styles.socialIcon}><img src="/images/Twitter.svg" alt="Twitter" /></div>
            <div className={styles.socialIcon}><img src="/images/Linkedin.svg" alt="LinkedIn" /></div>
          </div>
        </div>

        <div className={styles.footerCol}>
          <h4>Company</h4>
          <ul>
            <li><Link href="#">About Us</Link></li>
            <li><Link href="#">Careers</Link></li>
            <li><Link href="#">Partners</Link></li>
            <li><Link href="#">News</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <h4>Product</h4>
          <ul>
            <li><Link href="#">Features</Link></li>
            <li><Link href="#">Pricing</Link></li>
            <li><Link href="#">Hardware</Link></li>
            <li><Link href="#">Integration</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <h4>Support</h4>
          <ul>
            <li><Link href="#">Help Center</Link></li>
            <li><Link href="#">Contact Us</Link></li>
            <li><Link href="#">Community</Link></li>
            <li><Link href="#">Status</Link></li>
          </ul>
        </div>
      </div>
      <div className={styles.footerBottom}>
        © 2026 Smart Home Energy Optimizer. All rights reserved.
      </div>
    </footer>
  );
}
