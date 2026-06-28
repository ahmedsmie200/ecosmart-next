"use client";

import { useState, useEffect, useCallback } from 'react';
import BackLink from '@/components/BackLink';
import styles from './page.module.css';
import { useAuthGuard } from '@/hooks/useAuthGuard';


const HOME_ID = 1;

export default function TodayUsage() {
  const isChecking = useAuthGuard();

  const [daily, setDaily] = useState(0);
  const [weekly, setWeekly] = useState(0);
  const [monthly, setMonthly] = useState(0);
  const [percentage, setPercentage] = useState(0);

  
  const [dailyVsYesterday, setDailyVsYesterday] = useState(0);
  const [weeklyAverage, setWeeklyAverage] = useState(0);
  const [monthlyTarget, setMonthlyTarget] = useState(950);
  const [weeklyBars, setWeeklyBars] = useState([35, 55, 85, 45, 70, 95, 40]); 

  const [trendPoints, setTrendPoints] = useState([]); 
  const [error, setError] = useState('');

  
  const fetchOverview = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_usage_overview.php?home_id=${HOME_ID}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to load consumption data');
        return;
      }

     const payload = data.data || data;

const extractKwh = (val) => {
  if (typeof val === 'object' && val !== null) return val.usage_kwh ?? val.kwh ?? 0;
  return val ?? 0;
};

setWeekly(extractKwh(payload.weekly ?? payload.weekly_kwh));
setMonthly(extractKwh(payload.monthly ?? payload.monthly_kwh));
setPercentage(payload.percentage ?? payload.monthly_percentage ?? 0);

if (payload.daily_vs_yesterday !== undefined) setDailyVsYesterday(payload.daily_vs_yesterday);
if (payload.weekly_average !== undefined) setWeeklyAverage(payload.weekly_average);
if (payload.monthly_target !== undefined) setMonthlyTarget(payload.monthly_target);
if (payload.weekly_bars) setWeeklyBars(payload.weekly_bars);

    } catch (err) {
     setError('Failed to connect to the server. Please check your internet connection.');
    }
  }, []);

  
  const fetchTrend = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_usage_trend.php?home_id=${HOME_ID}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (response.ok) {
        
       const payload = data.data || data;
      const points = payload.trend || payload.values || payload.hourly || (Array.isArray(payload) ? payload : []);
       const numericPoints = Array.isArray(points)
  ? points.map(p => typeof p === 'object' ? (p.usage_kwh ?? p.value ?? p.kwh ?? 0) : p)
  : [];
setTrendPoints(numericPoints);
      }
    } catch (err) {
      console.error('Failed to load usage trend', err);
    }
  }, []);

 
  useEffect(() => {
    fetchTrend();
  }, [fetchTrend]);

  useEffect(() => {
  fetchOverview();
  const intervalId = setInterval(fetchOverview, 30000);
  return () => clearInterval(intervalId);
}, [fetchOverview]);
  
  useEffect(() => {
  const interval = setInterval(() => {
    setDaily(prev => {
      const change = (Math.random() - 0.5) * 2;
      const next = Math.max(0, Math.min(30, prev + change));
      return Math.round(next * 100) / 100;
    });
    setTrendPoints(prev => {
      const last = prev.length > 0 ? prev[prev.length - 1] : 15;
      const next = Math.max(0, Math.min(30, last + (Math.random() - 0.5) * 3));
      const updated = [...prev, next];
      return updated.slice(-50);
    });
  }, 1000);
  return () => clearInterval(interval);
}, []);

  const circumference = 201;
  const offset = circumference - (percentage / 100) * circumference;

  
  const buildSparklinePath = (points) => {
    if (!points || points.length === 0) return '';

    const max = Math.max(...points, 1);
    const stepX = 100 / (points.length - 1 || 1);

    return points
      .map((value, index) => {
        const x = index * stepX;
        const y = 28 - (value / max) * 24; 
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
}

  const trendPath = buildSparklinePath(trendPoints);

  if (isChecking) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.bodyWrapper}>
      <div className={styles.dashboardContainer} dir="ltr">
        <BackLink href="/#dashboard" />
        
        <header className={styles.mainHeader}>
          <p className={styles.subtitle}>REAL-TIME MONITORING</p>
          <h1 className={styles.mainTitle}>Today's Usage</h1>
        </header>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.topCardsGrid}>
          
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>Daily Usage</span>
              <div className={styles.iconWrapper}><i className="fa-solid fa-plug"></i></div>
            </div>
            <div className={styles.mainValue}>{daily} <span className={styles.unit}>KWH</span></div>
            
            <div className={styles.miniChartContainer}>
              <svg viewBox="0 0 100 30" className={styles.sparkline}>
                <path d="M 0 28 Q 40 28 65 16 T 85 10 L 85 28 L 100 28" fill="none" stroke="#f39c12" strokeWidth="2"/>
              </svg>
            </div>
            
            <p className={`${styles.comparison} ${dailyVsYesterday <= 0 ? styles.negative : ''}`}>
              <i className={`fa-solid fa-arrow-${dailyVsYesterday <= 0 ? 'down' : 'up'}`}></i> VS Yesterday: {Math.abs(dailyVsYesterday)}%
            </p>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>Weekly Usage</span>
              <div className={styles.iconWrapper}><i className="fa-regular fa-calendar"></i></div>
            </div>
            <div className={styles.mainValue}>{weekly} <span className={styles.unit}>KWH</span></div>
            
            <div className={styles.barChart}>
              {weeklyBars.map((height, index) => (
                <div
                  key={index}
                  className={`${styles.bar} ${index === weeklyBars.length - 2 ? styles.active : ''}`}
                  style={{ height: `${height}%` }}
                ></div>
              ))}
            </div>
            
            <p className={styles.comparison}>Average: {weeklyAverage} KWh/Day</p>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>Monthly Usage</span>
              <div className={styles.iconWrapper}><i className="fa-solid fa-house"></i></div>
            </div>
            <div className={styles.mainValue}>{monthly} <span className={styles.unit}>KWH</span></div>
            
            <div className={styles.progressCircleBox}>
              <svg viewBox="0 0 80 80">
                <circle className={styles.bg} cx="40" cy="40" r="32"></circle>
                <circle className={styles.progress} cx="40" cy="40" r="32" strokeDasharray="201" style={{ strokeDashoffset: offset }}></circle>
              </svg>
              <div className={styles.percentage}>{percentage}%</div>
            </div>
            
            <p className={styles.comparison}>Target: {monthlyTarget} kwh</p>
          </div>

        </div>

        <div className={styles.wideCard}>
          <div className={styles.cardHeader} style={{ marginBottom: '20px', justifyContent: 'flex-start', gap: '10px' }}>
            <i className="fa-solid fa-chart-bar" style={{ color: '#f39c12', fontSize: '16px' }}></i>
            <span className={styles.cardTitle} style={{ color: '#ffffff', fontWeight: 700, fontSize: '16px' }}>Energy Consumption Trend</span>
          </div>
          <div className={styles.mainChartArea}>
            {trendPath ? (
              <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={styles.gradientGraphBox} style={{ width: '100%', height: '100%' }}>
                <defs>
                  <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f39c12" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#f39c12" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={`${trendPath} L 100 30 L 0 30 Z`} fill="url(#trendGradient)" stroke="none" />
                <path d={trendPath} fill="none" stroke="#f39c12" strokeWidth="1" />
              </svg>
            ) : (
              <div className={styles.gradientGraphBox}></div>
            )}
            <div className={styles.timeLabels}>
              <span>12 AM</span>
              <span>4 AM</span>
              <span>8 AM</span>
              <span>12 PM</span>
              <span>4 PM</span>
              <span>8 PM</span>
              <span>Now</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}