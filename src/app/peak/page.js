  "use client";

  import { useState, useEffect, useCallback } from 'react';
  import BackLink from '@/components/BackLink';
  import { Bar } from 'react-chartjs-2';
  import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
  import styles from './page.module.css';
  import { useAuthGuard } from '@/hooks/useAuthGuard';

  ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

  const HOME_ID = 1;

  export default function PeakDetection() {
    const isChecking = useAuthGuard();

    const [usageData, setUsageData] = useState([]);
    const [hours, setHours] = useState([]);

    const [peakHour, setPeakHour] = useState('');
    const [maxUsage, setMaxUsage] = useState(0);
    const [estimatedCost, setEstimatedCost] = useState('');
    const [peakTimeRange, setPeakTimeRange] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchChartData = useCallback(async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/chart-data?home_id=${HOME_ID}`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );

        const data = await response.json();

        if (response.ok) {
          const payload = data.data || data;
          const values = payload.usage || payload.values || payload.data || [];
          const labels = payload.labels || payload.hours || [];

          setUsageData(Array.isArray(values) ? values : []);
          setHours(Array.isArray(labels) ? labels : []);
        }
      } catch (err) {
        console.error('Failed to load chart data', err);
      }
    }, []);

    const fetchForecast = useCallback(async () => {
      setIsLoading(true);
      setError('');

      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/forecast?home_id=${HOME_ID}`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || 'Failed to load forecast data.');
          return;
        }

        const payload = data.data || data;

        setPeakHour(payload.peak_hour || payload.peakHour || '');
        setMaxUsage(payload.max_usage ?? payload.peak_usage ?? 0);
        setEstimatedCost(payload.estimated_cost ?? payload.cost ?? '');
        setPeakTimeRange(payload.peak_time_range || payload.peakTimeRange || '');

      } catch (err) {
        setError('Failed to connect to the server. Please check your internet connection.');
      } finally {
        setIsLoading(false);
      }
    }, []);

    useEffect(() => {
      fetchChartData();
      fetchForecast();
    }, [fetchChartData, fetchForecast]);

    const chartData = {
      labels: hours,
      datasets: [{
        label: "Energy Usage (kWh)",
        data: usageData,
        backgroundColor: usageData.map(val => val === maxUsage ? "#f97316" : "#b49bf0"),
        borderRadius: 8
      }]
    };

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: "white" }
        },
        tooltip: {
          callbacks: {
            label: function(context) { return context.raw + " kWh"; }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,0.1)" }
        },
        y: {
          beginAtZero: true,
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,0.1)" }
        }
      }
    };

    if (isChecking) {
      return <p>Loading...</p>;
    }

    return (
      <div className={styles.bodyWrapper}>
        <div className={styles.peakContainer}>
          <BackLink href="/#dashboard" />

          <header className={styles.peakHeader}>
            <h1>Peak Detection</h1>
            <p>Analyze peak hours today</p>
          </header>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.label}>Peak Hour</span>
              <div className={`${styles.value} ${styles.highlight}`}>{peakHour || '—'}</div>
              <span className={styles.subtext}>Highest today</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.label}>Highest Usage</span>
              <div className={`${styles.value} ${styles.highlight}`}>{maxUsage ? `${maxUsage} kW` : '—'}</div>
              <span className={styles.subtext}>+23% above average</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.label}>Peak Time Range</span>
              <div className={`${styles.value} ${styles.highlight}`}>{peakTimeRange || '—'}</div>
              <span className={styles.subtext}>Custom range</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.label}>Estimated Cost</span>
              <div className={`${styles.value} ${styles.highlight}`}>{estimatedCost ? `$${estimatedCost}` : '—'}</div>
              <span className={styles.subtext}>For this load</span>
            </div>
          </div>

          <div className={styles.chartCard}>
            <h3>Usage (KWH) by Hour</h3>
            <div style={{ height: '350px' }}>
              {isLoading ? (
                <p>Loading chart...</p>
              ) : (
                <Bar data={chartData} options={chartOptions} />
              )}
            </div>
          </div>

          <div className={styles.rateSection}>
            <h3 className={styles.sectionLabel}>Daily Rate Table</h3>

            <div className={styles.rateRow}>
              <div className={styles.rateInfo}>
                <strong>12:00 AM – 5:00 AM</strong>
                <p>Very Low Rate – Very Low Usage</p>
              </div>
              <span className={`${styles.badge} ${styles.low}`}>Low</span>
            </div>

            <div className={styles.rateRow}>
              <div className={styles.rateInfo}>
                <strong>6:00 AM – 10:00 AM</strong>
                <p>Morning – Moderate Usage</p>
              </div>
              <span className={`${styles.badge} ${styles.medium}`}>Medium</span>
            </div>

            <div className={styles.rateRow}>
              <div className={styles.rateInfo}>
                <strong>11:00 AM – 3:00 PM</strong>
                <p>Midday – Peak Load</p>
              </div>
              <span className={`${styles.badge} ${styles.high}`}>High</span>
            </div>

            <div className={styles.rateRow}>
              <div className={styles.rateInfo}>
                <strong>4:00 PM – 7:00 PM</strong>
                <p>Evening – Peak Load</p>
              </div>
              <span className={`${styles.badge} ${styles.high}`}>High</span>
            </div>

            <div className={styles.rateRow}>
              <div className={styles.rateInfo}>
                <strong>8:00 PM – 11:59 PM</strong>
                <p>Night – Low Usage</p>
              </div>
              <span className={`${styles.badge} ${styles.medium}`}>Medium</span>
            </div>
          </div>
        </div>
      </div>
    );
  }