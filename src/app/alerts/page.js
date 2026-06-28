"use client";

import { useState, useEffect, useCallback } from 'react';
import BackLink from '@/components/BackLink';
import styles from './page.module.css';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const HOME_ID = 1;
const USER_ID = 1;

const severityIcon = (severity) => {
  switch (severity) {
    case 'critical': return '🔴';
    case 'high': return '🟠';
    case 'medium': return '🟡';
    case 'low': return '🟢';
    default: return 'ℹ️';
  }
};

const severityColor = (severity) => {
  switch (severity) {
    case 'critical': return '#ef4444';
    case 'high': return '#f97316';
    case 'medium': return '#eab308';
    case 'low': return '#22c55e';
    default: return '#94a3b8';
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
};

export default function Alerts() {
  const isChecking = useAuthGuard();

  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [counts, setCounts] = useState({
    critical: 1, high: 3, medium: 1, low: 0, info: 0,
  });

  const [trendData, setTrendData] = useState([2, 5, 3, 7, 4, 8, 3]);
  const [trendLabels, setTrendLabels] = useState(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [isLoading, setIsLoading] = useState(true);
  const [isAcking, setIsAcking] = useState(false);
  const [error, setError] = useState('');

  const fetchCounts = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_alerts_counts.php?home_id=${HOME_ID}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();
     if (response.ok && data) {
  const payload = data.data ?? data ?? {};
  const total = 
    (payload.critical_count ?? 0) +
    (payload.high_count ?? 0) +
    (payload.medium_count ?? 0) +
    (payload.low_count ?? 0) +
    (payload.info_count ?? 0);
  
  if (total > 0) {
    setCounts({
      critical: payload.critical_count ?? 0,
      high: payload.high_count ?? 0,
      medium: payload.medium_count ?? 0,
      low: payload.low_count ?? 0,
      info: payload.info_count ?? 0,
    });
  }
}
    } catch (err) {
      console.error('Failed to load alert counts', err);
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
     const params = new URLSearchParams({
  home_id: HOME_ID,
  tab: 'all',
  search: searchTerm,
  status: '',
});
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_alerts_list.php?${params.toString()}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Failed to load notifications');
        return;
      }
      const alertsList = Array.isArray(data.data) ? data.data : (data.data?.alerts || data.alerts || []);
      setAlerts(alertsList);
    } catch (err) {
      setError('Failed to connect to the server.');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, searchTerm]);

  const fetchTrend = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_alerts_trend.php?home_id=${HOME_ID}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();
      if (response.ok) {
        const payload = data.data || data;
        let trend = Array.isArray(payload) ? payload : (payload.trend || payload.values || []);
        if (Array.isArray(trend) && trend.length >= 7 && typeof trend[0] === 'object') {
          const labels = trend.map(item => {
            const d = new Date(item.day_date);
            return d.toLocaleDateString('en', { weekday: 'short' });
          });
          setTrendLabels(labels);
          setTrendData(trend.map(item => item.total_alerts ?? 0));
        }
      }
    } catch (err) {
      console.error('Failed to load alert trend', err);
    }
  }, []);

  useEffect(() => { fetchCounts(); }, [fetchCounts]);
  useEffect(() => { fetchTrend(); }, [fetchTrend]);
  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const handleAcknowledgeAll = async () => {
    setIsAcking(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api_alert_acknowledge_all.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ home_id: HOME_ID, user_id: USER_ID }),
      });
      if (!response.ok) { setError('فشل تأكيد التنبيهات'); return; }
      fetchAlerts();
    } catch (err) {
      setError('Failed to connect to the server');
    } finally {
      setIsAcking(false);
    }
  };

  const chartData = {
    labels: trendLabels,
    datasets: [{
      label: 'Alert Volume',
      data: trendData,
      backgroundColor: (context) => {
        const max = Math.max(...trendData);
        return context.parsed.y === max ? '#ef4444' : '#f97316';
      },
      borderRadius: 8,
      barThickness: 36,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => ` Alert Volume: ${context.parsed.y}`,
        }
      }
    },
    scales: {
      x: {
        display: true,
        ticks: { color: '#94a3b8', font: { size: 12 } },
        grid: { display: false },
        border: { display: false },
      },
      y: { display: false }
    }
  };

  const tabs = [
    { key: 'all', label: 'All Alerts' },
    { key: 'critical', label: 'Critical' },
    { key: 'high', label: 'High' },
    { key: 'medium', label: 'Medium' },
    { key: 'resolved', label: 'Resolved' },
  ];

  const getStatus = (alert) => {
    if (alert.is_resolved) return { label: 'Resolved', color: '#94a3b8' };
    if (alert.is_read) return { label: 'Acknowledged', color: '#f97316' };
    return { label: 'Active', color: '#ef4444' };
  };

  if (isChecking) return <p>Loading...</p>;

  return (
    <div className={styles.bodyWrapper}>
      <BackLink href="/#dashboard" />

      <div className={styles.header}>
        <div>
          <h1>Alerts Management</h1>
          <p>Monitor and respond to system notifications in real-time</p>
        </div>
        <button className={styles.btnAck} onClick={handleAcknowledgeAll} disabled={isAcking}>
          {isAcking ? 'Acknowledging...' : '✓ Acknowledge All'}
        </button>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.critical}`}>
          <div className={styles.statLabel}>● Critical</div>
          <div className={styles.statVal}>{counts.critical}</div>
        </div>
        <div className={`${styles.statCard} ${styles.high}`}>
          <div className={styles.statLabel}>▲ High</div>
          <div className={styles.statVal}>{counts.high}</div>
        </div>
        <div className={`${styles.statCard} ${styles.medium}`}>
          <div className={styles.statLabel}>● Medium</div>
          <div className={styles.statVal}>{counts.medium}</div>
        </div>
        <div className={`${styles.statCard} ${styles.low}`}>
          <div className={styles.statLabel}>● Low</div>
          <div className={styles.statVal}>{counts.low}</div>
        </div>
        <div className={`${styles.statCard} ${styles.info}`}>
          <div className={styles.statLabel}>Info</div>
          <div className={styles.statVal}>{counts.info}</div>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.alertsPanel}>
          <div className={styles.panelHeader}>
            <div className={styles.filterBtns}>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  className={activeTab === tab.key ? styles.active : ''}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              className={styles.searchIn}
              placeholder="Filter by type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <p>Loading alerts...</p>
          ) : alerts.length === 0 ? (
            <p>No alerts found.</p>
          ) : (
            alerts
              .filter(alert => {
                if (activeTab === 'all') return true;
                if (activeTab === 'resolved') return alert.is_resolved === 1;
                return alert.severity === activeTab;
              })
              .map((alert) => {
                const status = getStatus(alert);
                return (
                  <div key={alert.id} className={styles.alertItem}>
                    <div className={styles.alertLeft}>
                      <div className={styles.iconSquare}>{severityIcon(alert.severity)}</div>
                      <div className={styles.alertInfo}>
                        <h3>{alert.type}</h3>
                        <p>{alert.message}</p>
                        <div className={styles.metaTags}>
                          <span style={{ color: severityColor(alert.severity) }}>
                            ● {alert.severity}
                          </span>
                          <span style={{ color: status.color }}>
                            ● {status.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className={styles.timeLabel}>{formatDate(alert.created_at)}</div>
                  </div>
                );
              })
          )}
        </div>

        <div className={styles.chartPanel}>
          <div className={styles.chartTop}>
            <h2>Alert Volume Trend</h2>
            <span style={{ color: 'var(--orange-bright)' }}>📊</span>
          </div>
          <div className={styles.chartContainer}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}