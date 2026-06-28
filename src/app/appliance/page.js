"use client";

import { useState, useEffect, useCallback } from 'react';
import BackLink from '@/components/BackLink';
import styles from './page.module.css';
import { useAuthGuard } from '@/hooks/useAuthGuard';

const HOME_ID = 1;

export default function ApplianceBreakdown() {
  const isChecking = useAuthGuard();

  const [appliances, setAppliances] = useState([]);
  const [totalUsage, setTotalUsage] = useState(0);
  const [topConsumer, setTopConsumer] = useState(null);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppliances = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/appliances?home_id=${HOME_ID}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to load appliance data.');
        return;
      }

      const payload = data.data || data;
      setAppliances(payload.appliances || []);
      setTotalUsage(payload.total_usage ?? 0);
      setTopConsumer(payload.top_consumer ?? null);
      setEstimatedCost(payload.estimated_cost ?? 0);

    } catch (err) {
      setError('Failed to connect to the server. Please check your internet connection.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppliances();
  }, [fetchAppliances]);

  if (isChecking) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.bodyWrapper}>
      <div className={styles.container}>
        <BackLink href="/#dashboard" />

        <header className={styles.header}>
          <h1>Appliance Breakdown</h1>
          <p>Your usage today</p>
        </header>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {isLoading ? (
          <p>Loading appliance data...</p>
        ) : (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span>Total Usage</span>
                <h2>{totalUsage}</h2>
                <p>kWh</p>
              </div>
              <div className={styles.statCard}>
                <span>Top Consumer</span>
                <h2>{topConsumer?.name || '—'}</h2>
                <p>{topConsumer?.percentage ?? 0}% of total</p>
              </div>
              <div className={styles.statCard}>
                <span>Estimated Cost</span>
                <h2>{estimatedCost}EGP</h2>
                <p>Based on rate</p>
              </div>
            </div>

            <h3 className={styles.detailsTitle}>Appliance Details</h3>

            {appliances.length === 0 ? (
              <p>No appliance data found.</p>
            ) : (
              appliances.map((item) => (
                <div key={item.id || item.name} className={styles.applianceItem}>
                  <div className={styles.itemHeader}>
                    <div className={styles.itemName}>
                      <div className={`${styles.dot} ${styles[item.colorClass] || ''}`}></div> {item.name}
                    </div>
                    <div className={styles.usageInfo}>
                      <span className={styles.usageVal}>{item.usage_kwh} kWh</span>
                      <span className={styles.usageCost}>~{item.cost}EGP</span>
                    </div>
                  </div>
                  <div className={styles.progressContainer}>
                    <div
                      className={`${styles.progressBar} ${styles[item.colorClass] || ''}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <div className={styles.itemFooter}>
                    <span>Runtime: {item.runtime_hours} hours</span>
                    <span>{item.percentage}% of total</span>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}