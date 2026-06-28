"use client";

import { useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setSuccessMessage('');
  setIsLoading(true);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api_forgot_password.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      setError('No account was found with this email address');
      return;
    }

   setSuccessMessage('A password reset link has been sent to your email successfully.');
    setEmail('');

  } catch (err) {
    setError('Failed to connect to the server. Please check your internet connection.');
  } finally {
    setIsLoading(false);
  }
};
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.mainLoginHeader}>
        <h1>Forgot Password</h1>
        <p className={styles.tagline}>We'll help you get back into your account</p>
      </div>

      <div className={styles.contentContainer}>
        <div className={styles.formCard}>
          <h2>Reset Your Password</h2>
          <p className={styles.subtext}>Enter your email and we'll send you a reset link</p>

          {error && <div className={styles.errorMessage}>{error}</div>}
          {successMessage && <div className={styles.successMessage}>{successMessage}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label>Email Address</label>
              <div className={styles.inputWrapper}>
                <i className="fa-regular fa-envelope"></i>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className={styles.btnLogin} disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <div className={styles.signupLink}>
            Remembered your password? <Link href="/login">Back to Login</Link>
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