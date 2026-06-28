"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import styles from './page.module.css';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token && token !== 'undefined');
  }, []);

  const savings = isLoggedIn
    ? { avg: '45EGP/mo', reduction: '35%', co2: '-120kg' }
    : { avg: '***', reduction: '***', co2: '***' };

  return (
    <>
      <Navbar />
      <main>
        {/* HERO SECTION */}
        <section className={styles.hero} id="home">
          <div className={`${styles.container} ${styles.heroContent}`}>
            <div className={styles.heroText}>
              <h1>Smart Home<br/>Energy Optimizer</h1>
              <p>Welcome To Your Energy-Saving Home. Control, analyze,<br/>and optimize your consumption effortlessly.</p>
              <Link href="/signup" className={styles.btnOrange}>Start Optimizing Now →</Link>
            </div>
            <div className={styles.heroRightImg}>
              <img src="/images/Mobile App.svg" alt="Smart Home Image" className={styles.heroRightImgInner} />
            </div>
          </div>
          <div className={styles.heroWave}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200" preserveAspectRatio="none">
              <path fill="#ffffff" d="M0,96 C360,160 720,40 1080,120 C1260,160 1350,140 1440,110 L1440,200 L0,200 Z"></path>
            </svg>
          </div>
        </section>

        {/* KEY FEATURES SECTION */}
        <section className={styles.sectionWhite} id="features">
          <h2 className={styles.sectionTitleDark}>Key Features</h2>
          <p className={styles.sectionSubDark}>Everything you need to manage your home energy efficiently</p>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <img src="/images/Energy Analytics.svg" alt="Energy Icon" className={styles.featureIcon} />
              <h3>Energy Analytics</h3>
              <p>Track your consumption patterns in real-time with detailed graphs and actionable insights to reduce waste.</p>
            </div>
            <div className={styles.featureCard}>
              <img src="/images/Appliance.svg" alt="Appliance Icon" className={styles.featureIcon} />
              <h3>Appliance Breakdown</h3>
              <p>See energy usage by each appliance. Focus on high-consuming devices to save more</p>
            </div>
            <div className={styles.featureCard}>
              <img src="/images/Peak.svg" alt="Peak Icon" className={styles.featureIcon} />
              <h3>Peak Detection</h3>
              <p>Identify and reduce your highest-consumption hours</p>
            </div>
          </div>
        </section>

        {/* DASHBOARD OVERVIEW SECTION */}
        <section className={styles.sectionPurple} id="dashboard">
          <h2 className={styles.sectionTitleLight}>Dashboard Overview</h2>
          <p className={styles.sectionSubLight}>A unified view of your home's performance</p>
          <div className={styles.dashboardGrid}>
            <Link href="/today-usage" className={styles.imageBtn}>
              <div className={styles.dashCard}>
                <div className={styles.dashCardTitle}>Today's Usage</div>
                <div className={styles.dashCardSub}>Real-Time Monitoring</div>
                <img src="/images/Today..jpeg" alt="Usage Statistics" />
              </div>
            </Link>
            <Link href="/active-devices" className={styles.imageBtn}>
              <div className={styles.dashCard}>
                <div className={styles.dashCardTitle}>Active Devices</div>
                <div className={styles.dashCardSub}>Currently Running</div>
                <img src="/images/Active.....jpeg" alt="Active Devices" />
              </div>
            </Link>
            <Link href="/alerts" className={styles.imageBtn}>
              <div className={styles.dashCard}>
                <div className={styles.dashCardTitle}>Alerts</div>
                <div className={styles.dashCardSub}>Recent Notifications</div>
                <img src="/images/Alerts.....jpeg" alt="Alerts" />
              </div>
            </Link>
          </div>
        </section>

        {/* PEAK DETECTION SECTION */}
        <section className={styles.sectionPeakWhite}>
          <h2 className={styles.sectionTitleDark}>Peak Detection</h2>
          <p className={styles.sectionSubDark}>Identify and reduce your highest-consumption hours</p>
          <div className={styles.imageOnlyContainer}>
            <img src="/images/Peak.png" alt="Peak Detection Chart" />
          </div>
          <Link href="/peak" className={styles.btnStart}>Start Now</Link>
        </section>

        {/* APPLIANCE BREAKDOWN SECTION */}
        <section className={styles.sectionAppliancePurple}>
          <h2 className={styles.sectionTitleLight}>Appliance Breakdown</h2>
          <p className={styles.sectionSubLight}>See energy usage by each appliance. Focus on high-consuming devices to save more</p>
          <div className={styles.imageOnlyContainer}>
            <img src="/images/Appliance .jpeg" alt="Appliance Breakdown Chart" />
          </div>
          <Link href="/appliance" className={styles.btnStart}>Start Now</Link>
        </section>

        {/* ENERGY SAVINGS SECTION */}
        <section className={styles.savingsSection}>
          <h2 className={styles.sectionTitleDark}>Energy Savings</h2>
          <p className={styles.sectionSubDark}>Tangible results from smart optimization</p>
          <div className={styles.savingsGrid}>
            <div className={styles.savingsCardLight}>
              <div className={styles.savingsVal}>{savings.avg}</div>
              <div className={styles.savingsLabel}>Average Savings</div>
            </div>
            <div className={styles.savingsCardDark}>
              <div className={styles.savingsVal}>{savings.reduction}</div>
              <div className={styles.savingsLabel}>Energy Reduction</div>
            </div>
            <div className={styles.savingsCardLight}>
              <div className={styles.savingsVal}>{savings.co2}</div>
              <div className={styles.savingsLabel}>CO2 Footprint</div>
            </div>
          </div>
          
          
        </section>
      </main>
      <Footer />
    </>
  );
}
