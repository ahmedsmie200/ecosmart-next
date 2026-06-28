"use client";
import styles from './page.module.css';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  
  const tokenFromUrl = searchParams.get('token') || '';

  const [resetToken, setResetToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (newPassword !== confirmPassword) {
     setError('The new password and confirmation password do not match');
      return;
    }

    if (!resetToken) {
      setError('The password reset link is invalid or has expired');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api_reset_password.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reset_token: resetToken,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to reset the password. Please make sure the link is valid');
        return;
      }

      setSuccessMessage('Password changed successfully! You will be redirected to the login page...');

      setTimeout(() => {
        router.push('/login');
      }, 1500);

    } catch (err) {
      setError('Failed to connect to the server. Make sure the server is running ');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.mainLoginHeader}>
        <h1>Reset Password</h1>
        <p className={styles.tagline}>Create a new password for your account</p>
      </div>

      <div className={styles.contentContainer}>
        <div className={styles.formCard}>
          <h2>Set New Password</h2>
          <p className={styles.subtext}>Enter your new password below</p>

          {error && <div className={styles.errorMessage}>{error}</div>}
          {successMessage && <div className={styles.successMessage}>{successMessage}</div>}

          <form onSubmit={handleSubmit}>
           
            {!tokenFromUrl && (
              <div className={styles.inputGroup}>
                <label>Reset Token</label>
                <div className={styles.inputWrapper}>
                  <i className="fa-solid fa-key"></i>
                  <input
                    type="text"
                    placeholder="Paste your reset token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label>New Password</label>
              <div className={styles.inputWrapper}>
                <i className="fa-solid fa-lock"></i>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Confirm New Password</label>
              <div className={styles.inputWrapper}>
                <i className="fa-solid fa-lock"></i>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className={styles.btnLogin} disabled={isLoading}>
              {isLoading ? 'Resetting...' : 'Reset Password'}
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


export default function ResetPassword() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}