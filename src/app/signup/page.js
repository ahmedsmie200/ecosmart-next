"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

export default function Signup() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    
    if (formData.password !== formData.confirmPassword) {
     setError('Password and confirmation password do not match');
      return;
    }

    if (!acceptedTerms) {
      setError('You must agree to the Terms and Conditions first');
      return;
    }

    setIsLoading(true);

    try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api_signup.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.fullName,
          username: formData.username,
          email: formData.email,
          password: formData.password,
          accepted_terms: acceptedTerms ? 1 : 0,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
      setError(data.message || 'An error occurred while creating the account');
        return;
      }

      setSuccessMessage('Account created successfully! You will be redirected to the login page...');

     
      setTimeout(() => {
        router.push('/login');
      }, 1500);

    } catch (err) {
    setError('Failed to connect to the server. Make sure the server is running and accessible.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.infoSide}>
          <h1>Create Account</h1>
          <p className={styles.tagline}>Join EcoSmart Today and start making a difference.</p>
          
          <div className={styles.benefitsBox}>
            <h3><i className="fa-regular fa-star" style={{ color: '#e67e22' }}></i> Why Join Us?</h3>
            
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><i className="fa-solid fa-clock"></i></div>
              <div className={styles.benefitText}>
                <h4>Smart Dashboard</h4>
                <p>Track your energy consumption and carbon footprint in real-time with intuitive analytics.</p>
              </div>
            </div>
            
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><i className="fa-solid fa-dollar-sign"></i></div>
              <div className={styles.benefitText}>
                <h4>Cost Savings</h4>
                <p>Receive personalized recommendations to reduce your utility bills and save money.</p>
              </div>
            </div>

            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><i className="fa-solid fa-users"></i></div>
              <div className={styles.benefitText}>
                <h4>Community Goals</h4>
                <p>Participate in local eco-challenges and see how your neighborhood is performing.</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.formCard}>
          <h2>Sign Up</h2>
          <p className={styles.subtext}>Enter your details to get started</p>

          {error && <div className={styles.errorMessage}>{error}</div>}
          {successMessage && <div className={styles.successMessage}>{successMessage}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label>Full Name</label>
              <div className={styles.inputWrapper}>
                <i className="fa-regular fa-user"></i>
                <input
                  type="text"
                  name="fullName"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Username</label>
              <div className={styles.inputWrapper}>
                <i className="fa-regular fa-user"></i>
                <input
                  type="text"
                  name="username"
                  placeholder="johndoe"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Email Address</label>
              <div className={styles.inputWrapper}>
                <i className="fa-regular fa-envelope"></i>
                <input
                  type="email"
                  name="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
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
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className={styles.passwordStrength}>
                <div className={`${styles.strengthBar} ${styles.red}`}></div>
                <div className={`${styles.strengthBar} ${styles.yellow}`}></div>
                <div className={styles.strengthBar}></div>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Confirm Password</label>
              <div className={styles.inputWrapper}>
                <i className="fa-solid fa-lock"></i>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.termsContainer}>
              <input
                type="checkbox"
                id="terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <label htmlFor="terms">I agree to the <Link href="#">Terms of Service</Link> and <Link href="#">Privacy Policy</Link>.</label>
            </div>
            
            <button type="submit" className={styles.btnSubmit} disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className={styles.divider}>Or sign up with</div>

          <div className={styles.socialLogin}>
            <div className={`${styles.socialBtn} ${styles.google}`}><i className="fa-brands fa-google"></i></div>
            <div className={`${styles.socialBtn} ${styles.facebook}`}><i className="fa-brands fa-facebook-f"></i></div>
            <div className={`${styles.socialBtn} ${styles.apple}`}><i className="fa-brands fa-apple"></i></div>
          </div>

          <div className={styles.footerLink}>
            Already have an account? <Link href="/login">Log in here</Link>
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