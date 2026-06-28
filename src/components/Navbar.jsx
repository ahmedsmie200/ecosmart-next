"use client";
import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from './Navbar.module.css';

const HOME_ID = 1;

export default function Navbar() {
  const router = useRouter();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const panelRef = useRef(null);
  const bellRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target) &&
        bellRef.current &&
        !bellRef.current.contains(event.target)
      ) {
        setIsPanelOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token && token !== 'undefined');
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'undefined') return;
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_alerts_counts.php?home_id=${HOME_ID}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();
      if (response.ok) {
        const counts = data.data || data;
        const total =
          (counts.critical_count || 0) +
          (counts.high_count || 0) +
          (counts.medium_count || 0) +
          (counts.low_count || 0) +
          (counts.info_count || 0);
        setUnreadCount(total);
      }
    } catch (err) {
      console.error('Failed to load unread alerts count', err);
    }
  }, []);

  const fetchRecentAlerts = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'undefined') return;
    setIsLoadingAlerts(true);
    try {
      const params = new URLSearchParams({ home_id: HOME_ID, tab: 'all', search: '', status: '' });
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_alerts_list.php?${params.toString()}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();
      if (response.ok) {
        const alertsList = Array.isArray(data.data) ? data.data : (data.data?.alerts || data.alerts || []);
        setRecentAlerts(alertsList.slice(0, 5));
      }
    } catch (err) {
      console.error('Failed to load recent alerts', err);
    } finally {
      setIsLoadingAlerts(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    fetchUnreadCount();
  }, [isLoggedIn, fetchUnreadCount]);

  useEffect(() => {
    if (isPanelOpen) fetchRecentAlerts();
  }, [isPanelOpen, fetchRecentAlerts]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navLogo}>
        <Image src="/images/Logo.svg" alt="EcoSmart Logo" width={45} height={45} />
        <span>EcoSmart</span>
      </div>

      <ul className={styles.navLinks}>
        <li><Link href="/#home">Home</Link></li>
        <li><Link href="/#features">Features</Link></li>
        <li><Link href="/#dashboard">Dashboard</Link></li>
        <li><Link href="/#footer-section">About</Link></li>
        <li><Link href="/#footer-section">Contact</Link></li>
      </ul>

      <div className={styles.navRight}>
        <div className={styles.navBellContainer} ref={bellRef} onClick={() => setIsPanelOpen(!isPanelOpen)}>

          <div
            className={`${styles.notificationPanel} ${isPanelOpen ? styles.active : ''}`}
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.panelHeader}>
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className={styles.panelCount}>{unreadCount} new</span>
              )}
            </div>

            <div className={styles.panelBody}>
              {isLoadingAlerts ? (
                <div className={styles.emptyState}><p>Loading...</p></div>
              ) : recentAlerts.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>📥</div>
                  <h3>No Notifications Yet</h3>
                  <p>Your latest updates and alerts will appear here.</p>
                </div>
              ) : (
                recentAlerts.map((alert) => {
                  const severityClass =
                    alert.severity === 'critical' ? styles.badgeCritical :
                    alert.severity === 'high' ? styles.badgeHigh :
                    alert.severity === 'medium' ? styles.badgeMedium :
                    alert.severity === 'low' ? styles.badgeLow :
                    styles.badgeDefault;
                  const icon =
                    alert.severity === 'critical' ? '🔴' :
                    alert.severity === 'high' ? '🟠' :
                    alert.severity === 'medium' ? '🟡' :
                    alert.severity === 'low' ? '🟢' : 'ℹ️';
                  return (
                    <div key={alert.id} className={styles.notificationItem}>
                      <span className={styles.notificationItemIcon}>{icon}</span>
                      <div className={styles.notificationItemContent}>
                        <p className={styles.notificationItemTitle}>{alert.type}</p>
                        <p className={styles.notificationItemDesc}>{alert.message}</p>
                      </div>
                      <span className={`${styles.notificationItemBadge} ${severityClass}`}>
                        {alert.severity}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className={styles.panelFooter}>
              <Link href="/alerts">View All</Link>
            </div>
          </div>

          <Image src="/images/Notifications.svg" alt="Notifications" width={24} height={24} style={{ marginRight: '5px' }} />
          {unreadCount > 0 && (
            <span className={styles.notificationBadge}>{unreadCount}</span>
          )}
        </div>

        {isLoggedIn ? (
          <button onClick={handleLogout} className={styles.btnOrange}>Logout</button>
        ) : (
          <Link href="/signup" className={styles.btnOrange}>Get Started</Link>
        )}
      </div>
    </nav>
  );
}