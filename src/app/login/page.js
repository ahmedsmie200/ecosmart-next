"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

export default function Login() {
  const router = useRouter();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
   const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api_login.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
        body: JSON.stringify({
          email_or_username: emailOrUsername,
          password: password,
        }),
      });
const data = await response.json();

if (!response.ok || !data.success) {
  setError(data.message || 'Invalid login credentials');
  return;
}


if (data.data && data.data.token) {
  localStorage.setItem('token', data.data.token);
} else {
 setError('Login token was not received from the server');
  return;
}

if (data.data.user) {
  localStorage.setItem('user', JSON.stringify(data.data.user));
}


router.push('/');

    } catch (err) {
      setError('Failed to connect to the server. Make sure the server is running and accessible.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.mainLoginHeader}>
        <h1>Login</h1>
        <p className={styles.tagline}>Join EcoSmart Today and start making a difference</p>
      </div>

      <div className={styles.contentContainer}>
        <div className={styles.formCard}>
          <h2>Log In</h2>
          <p className={styles.subtext}>Please enter your details to Log In</p>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label>Email or Username</label>
              <div className={styles.inputWrapper}>
                <i className="fa-regular fa-envelope"></i>
                <input
                  type="text"
                  placeholder="Enter your email"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Password</label>
              <div className={styles.inputWrapper}>
                <i className="fa-solid fa-lock"></i>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.extraActions}>
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />{' '}
                Remember me
              </label>
             <Link href="/forgot-password">Forgot password?</Link>
            </div>

            <button type="submit" className={styles.btnLogin} disabled={isLoading}>
              {isLoading ? 'Logging In...' : 'Log In'}
            </button>
          </form>

          <div className={styles.divider}>Or continue with</div>

          <div className={styles.socialLogin}>
            <div className={styles.socialBtn} style={{ color: '#ea4335' }}><i className="fa-brands fa-google"></i></div>
            <div className={styles.socialBtn} style={{ color: '#3b5998' }}><i className="fa-brands fa-facebook-f"></i></div>
            <div className={styles.socialBtn} style={{ color: '#000' }}><i className="fa-brands fa-apple"></i></div>
          </div>

          <div className={styles.signupLink}>
            Don't have an account? <Link href="/signup">Sign up now</Link>
          </div>
        </div>

        <div className={styles.infoSide}>
          <div className={styles.qCard}>
            <h3><i className="fa-solid fa-crown"></i> Benefits of Logging In</h3>
            <div className={styles.benefitSubItem}>
              <h4>Personalized Dashboard</h4>
              <p>Access your custom metrics and tracking instantly.</p>
            </div>
            <div className={styles.benefitSubItem}>
              <h4>Priority Support</h4>
              <p>Get faster responses from our dedicated team.</p>
            </div>
          </div>

          <div className={styles.qCard}>
            <h3><i className="fa-regular fa-comments"></i> Quick FAQ</h3>
            <div className={styles.faqItem}>
              <div className={styles.faqHeader}>
                <span>Can I use biometric login?</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className={styles.faqContent}>
                Yes, if you are using our mobile app or a supported browser, you can enable Touch ID or Face ID in settings.
              </div>
            </div>

            <div className={styles.faqItem}>
              <div className={styles.faqHeader}>
                <span>What if I lose access to my email?</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className={styles.faqContent}>
                You can verify your identity using the recovery phone number associated with your account.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottomNav}>
        <span>Privacy Policy</span>
        <span>Terms of Service</span>
        <span>Cookie Policy</span>
        <span>Help Center</span>
      </div>
    </div>
  );
}